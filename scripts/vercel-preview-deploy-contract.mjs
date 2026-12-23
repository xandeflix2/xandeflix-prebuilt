// CANON-01-VERCEL-PREVIEW-DEPLOY-01 — Separate fail-closed Preview-only deployment contract.
// Never deploys to production, never assigns production domains, never bypasses attestation.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {
  POLICY,
  PREBUILT_WORKFLOW,
  PrebuiltError,
  sha256,
  unpackTar,
  inspectOutput,
  verifyAttestation,
} from './vercel-prebuilt-contract.mjs';

export const PREVIEW_DEPLOY_GATE = 'CANON-01-VERCEL-PREVIEW-DEPLOY-01';
export const PREVIEW_DEPLOY_WORKFLOW = '.github/workflows/vercel-preview-deploy.yml';
export const PREVIEW_DEPLOY_SCRIPT = 'scripts/vercel-preview-deploy-contract.mjs';
export const PREVIEW_DEPLOY_TEST = 'scripts/test-vercel-preview-deploy-contract.mjs';
export const FORBIDDEN_PRODUCTION_DOMAINS = Object.freeze([
  'xandeflix.vercel.app',
  'xandeflix-prebuilt-nm3x.vercel.app',
  'xandeflix-prebuilt.vercel.app',
]);

export class PreviewDeployError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

const need = (value, code) => {
  if (!value) throw new PreviewDeployError(code);
};
const gitSha = (v) => typeof v === 'string' && /^[a-f0-9]{40}$/.test(v);
const sha256Hex = (v) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const positive = (v) =>
  typeof v === 'string' && /^[1-9][0-9]{0,15}$/.test(v) && Number.isSafeInteger(Number(v));

export function validatePreviewDeployWorkflow(text) {
  const lf = Buffer.from(text).toString('utf8').replaceAll('\r\n', '\n');
  need(lf.includes('workflow_dispatch:'), 'PREVIEW_WORKFLOW_MANUAL_ONLY');
  need(!/^\s*(push|pull_request|pull_request_target):/m.test(lf), 'PREVIEW_WORKFLOW_AUTO_TRIGGER_FORBIDDEN');
  need(/^\s*environment:\s*preview\s*$/m.test(lf), 'PREVIEW_WORKFLOW_ENVIRONMENT_REQUIRED');
  need(!/^\s*environment:\s*production\s*$/m.test(lf), 'PREVIEW_WORKFLOW_PRODUCTION_FORBIDDEN');
  need(!/--prod\b|--target[=\s]+production\b|\bvercel\s+promote\b|\bvercel\s+alias\b/.test(lf), 'PREVIEW_WORKFLOW_PRODUCTION_COMMAND_FORBIDDEN');
  need(lf.includes('vercel@' + POLICY.cliVersion), 'PREVIEW_WORKFLOW_CLI_PIN_REQUIRED');
  need(lf.includes('node scripts/vercel-preview-deploy-contract.mjs deploy'), 'PREVIEW_WORKFLOW_CONTRACT_REQUIRED');
  for (const domain of FORBIDDEN_PRODUCTION_DOMAINS) {
    need(!lf.includes(domain), 'PREVIEW_WORKFLOW_PRODUCTION_DOMAIN_FORBIDDEN');
  }
  return {result: 'PASS', targetEnvironment: 'preview', productionAuthorized: false};
}

export function previewContextFromEnvironment(env) {
  need(env.GITHUB_ACTIONS === 'true' && env.RUNNER_ENVIRONMENT === 'github-hosted', 'PREVIEW_HOSTED_ACTIONS_REQUIRED');
  need(env.GITHUB_SERVER_URL === 'https://github.com' && env.GITHUB_REPOSITORY === POLICY.repository, 'PREVIEW_REPOSITORY_MISMATCH');
  need(env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.GITHUB_REF === POLICY.ref, 'PREVIEW_MAIN_DISPATCH_REQUIRED');
  need(gitSha(env.EXPECTED_SOURCE_SHA), 'PREVIEW_SOURCE_SHA_INVALID');
  need(sha256Hex(env.EXPECTED_ARTIFACT_SHA256), 'PREVIEW_DIGEST_INVALID');
  need(positive(env.BUILD_RUN_ID) && positive(env.BUILD_RUN_ATTEMPT), 'PREVIEW_BUILD_RUN_ID_INVALID');
  need(env.DEPLOY_ENVIRONMENT === 'preview', 'PREVIEW_ENVIRONMENT_ONLY');
  need(env.TARGET_PROJECT_ID === POLICY.projectId && env.TARGET_TEAM_ID === POLICY.teamId, 'PREVIEW_PROJECT_IDENTITY_MISMATCH');
  return {
    schema: 1,
    repository: POLICY.repository,
    sourceSha: env.EXPECTED_SOURCE_SHA,
    referenceCommit: POLICY.baseline,
    workflow: PREBUILT_WORKFLOW,
    ref: POLICY.ref,
    runId: env.BUILD_RUN_ID,
    runAttempt: env.BUILD_RUN_ATTEMPT,
    projectId: POLICY.projectId,
    teamId: POLICY.teamId,
    environment: 'preview',
    cliVersion: POLICY.cliVersion,
    expectedArtifactSha256: env.EXPECTED_ARTIFACT_SHA256,
  };
}

export function buildPreviewDeployArgs(cliEntry) {
  const args = [
    cliEntry,
    'deploy',
    '--prebuilt',
    '--yes',
    '--non-interactive',
    '--scope',
    POLICY.teamId,
  ];
  assertPreviewOnlyArgs(args);
  return args;
}

export function assertPreviewOnlyArgs(args) {
  need(Array.isArray(args) && args.includes('deploy') && args.includes('--prebuilt'), 'PREVIEW_ARGS_INVALID');
  for (const arg of args) {
    const s = String(arg);
    need(!/^--prod\b|^--target=production$|^production$|^promote$|^alias$/i.test(s), 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN');
    for (const domain of FORBIDDEN_PRODUCTION_DOMAINS) {
      need(!s.includes(domain), 'PREVIEW_PRODUCTION_DOMAIN_FORBIDDEN');
    }
  }
  return true;
}

export function assertPreviewDeploymentUrl(urlText) {
  const cleaned = String(urlText || '').trim();
  need(/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(cleaned), 'PREVIEW_URL_INVALID');
  const host = new URL(cleaned).hostname.toLowerCase();
  for (const domain of FORBIDDEN_PRODUCTION_DOMAINS) {
    need(host !== domain, 'PREVIEW_PRODUCTION_DOMAIN_FORBIDDEN');
  }
  need(host.startsWith(POLICY.projectName + '-'), 'PREVIEW_URL_PROJECT_MISMATCH');
  return cleaned;
}

export function extractVerifiedPrebuiltTar(archiveBytes, destDir, context) {
  need(Buffer.isBuffer(archiveBytes), 'PREVIEW_ARCHIVE_INVALID');
  need(sha256(archiveBytes) === context.expectedArtifactSha256, 'PREVIEW_ARTIFACT_DIGEST_MISMATCH');
  let entries;
  try {
    entries = unpackTar(archiveBytes);
  } catch (e) {
    throw new PreviewDeployError(e instanceof PrebuiltError ? e.code : 'PREVIEW_ARCHIVE_UNSAFE');
  }
  const manifestRaw = entries.get('manifest.json');
  need(manifestRaw, 'PREVIEW_MANIFEST_MISSING');
  let manifest;
  try {
    manifest = JSON.parse(manifestRaw.toString('utf8'));
  } catch {
    throw new PreviewDeployError('PREVIEW_MANIFEST_INVALID');
  }
  need(manifest.repository === POLICY.repository, 'PREVIEW_MANIFEST_REPOSITORY_MISMATCH');
  need(manifest.workflow === PREBUILT_WORKFLOW, 'PREVIEW_MANIFEST_WORKFLOW_MISMATCH');
  need(manifest.sourceSha === context.sourceSha, 'PREVIEW_MANIFEST_SHA_MISMATCH');
  need(manifest.projectId === POLICY.projectId && manifest.teamId === POLICY.teamId, 'PREVIEW_MANIFEST_PROJECT_MISMATCH');
  need(manifest.environment === 'preview', 'PREVIEW_MANIFEST_ENVIRONMENT_MISMATCH');

  const outputFiles = new Map();
  for (const [name, bytes] of entries) {
    if (name === 'manifest.json') continue;
    need(name.startsWith('.vercel/output/'), 'PREVIEW_UNEXPECTED_ARCHIVE_ENTRY');
    const rel = name.slice('.vercel/output/'.length);
    need(!rel.includes('..') && !path.isAbsolute(rel), 'PREVIEW_PATH_TRAVERSAL_REJECTED');
    outputFiles.set(rel, bytes);
  }
  try {
    inspectOutput(outputFiles);
  } catch (e) {
    throw new PreviewDeployError(e instanceof PrebuiltError ? e.code : 'PREVIEW_OUTPUT_INVALID');
  }

  const resolvedDest = path.resolve(destDir);
  need(!fs.existsSync(path.join(resolvedDest, '.vercel')), 'PREVIEW_DEST_NOT_CLEAN');
  fs.mkdirSync(path.join(resolvedDest, '.vercel', 'output'), {recursive: true});
  for (const [rel, bytes] of outputFiles) {
    const target = path.resolve(resolvedDest, '.vercel', 'output', rel);
    need(target.startsWith(path.resolve(resolvedDest, '.vercel', 'output') + path.sep), 'PREVIEW_PATH_TRAVERSAL_REJECTED');
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.writeFileSync(target, bytes, {flag: 'wx'});
  }
  const projectJson = {
    orgId: POLICY.teamId,
    projectId: POLICY.projectId,
    projectName: POLICY.projectName,
  };
  fs.writeFileSync(path.join(resolvedDest, '.vercel', 'project.json'), JSON.stringify(projectJson) + '\n', {flag: 'wx', mode: 0o600});
  return {fileCount: outputFiles.size, artifactSha256: sha256(archiveBytes), projectId: POLICY.projectId, teamId: POLICY.teamId};
}

function cliPath() {
  need(process.env.RUNNER_TEMP && path.isAbsolute(process.env.RUNNER_TEMP), 'PREVIEW_CLI_REQUIRED');
  const base = path.join(process.env.RUNNER_TEMP, 'xandeflix-vercel/node_modules/vercel');
  const pkg = JSON.parse(fs.readFileSync(path.join(base, 'package.json'), 'utf8'));
  need(pkg.version === POLICY.cliVersion, 'PREVIEW_CLI_VERSION_MISMATCH');
  return path.join(base, 'dist/vc.js');
}

async function main() {
  need(process.argv.length === 3 && process.argv[2] === 'deploy', 'PREVIEW_UNSUPPORTED_COMMAND');
  const root = fileURLToPath(new URL('..', import.meta.url));
  validatePreviewDeployWorkflow(fs.readFileSync(path.join(root, PREVIEW_DEPLOY_WORKFLOW), 'utf8'));
  const context = previewContextFromEnvironment(process.env);
  need(typeof process.env.VERCEL_TOKEN === 'string' && process.env.VERCEL_TOKEN.trim().length > 0, 'PREVIEW_DEPLOY_TOKEN_REQUIRED');
  need(typeof process.env.GH_TOKEN === 'string' && process.env.GH_TOKEN.trim().length > 0, 'PREVIEW_GH_TOKEN_REQUIRED');

  const pkgDir = path.join(root, 'tmp/preview-deploy-package');
  const archivePath = path.join(pkgDir, 'prebuilt.tar');
  const bundlePath = path.join(pkgDir, 'attestation.sigstore.json');
  const {expectedArtifactSha256, ...attestContext} = context;
  verifyAttestation(archivePath, bundlePath, attestContext);

  const stageDir = path.join(root, 'tmp/preview-deploy-stage');
  const extracted = extractVerifiedPrebuiltTar(fs.readFileSync(archivePath), stageDir, context);
  const args = buildPreviewDeployArgs(cliPath());
  const output = execFileSync(process.execPath, args, {
    cwd: stageDir,
    encoding: 'utf8',
    timeout: 10 * 60 * 1000,
    env: {...process.env, VERCEL_ORG_ID: POLICY.teamId, VERCEL_PROJECT_ID: POLICY.projectId},
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  const previewUrl = assertPreviewDeploymentUrl(output.split(/\r?\n/).filter(Boolean).at(-1));
  console.log(JSON.stringify({
    result: 'PASS',
    gate: PREVIEW_DEPLOY_GATE,
    environment: 'preview',
    productionAuthorized: false,
    projectId: POLICY.projectId,
    teamId: POLICY.teamId,
    sourceSha: context.sourceSha,
    artifactSha256: extracted.artifactSha256,
    previewUrl,
  }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e instanceof PreviewDeployError || e instanceof PrebuiltError ? e.code : 'PREVIEW_FAIL_CLOSED');
    process.exitCode = 1;
  });
}
