// CANON-01-VERCEL-PREVIEW-DEPLOY-01 — Separate fail-closed Preview-only deployment contract.
// Never deploys to production, never assigns production domains, never bypasses attestation.
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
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
export const PREVIEW_DEPLOY_WORKFLOW_SHA256 = '35ed234357819ae76bd00985eb0770bad208049f9e1bca20a44dc44c99943644';
export const PREVIEW_CLI_COMPATIBILITY_GATE = 'XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01';
// Build/attestation stays on POLICY.cliVersion (64.7.0); only Preview
// publication moves to the native CLI below.
export const PREVIEW_CLI_VERSION = '69.10.0';
export const PREVIEW_CLI_INSTALL_DIR = 'xandeflix-vercel-preview';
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
  need(!/--prod\b|--target\b|--environment[=\s]+production\b|--temporary\b|--create-if-missing\b|\bvercel\s+promote\b|\bvercel\s+alias\b/.test(lf), 'PREVIEW_WORKFLOW_PRODUCTION_COMMAND_FORBIDDEN');
  need(!lf.includes('vercel@' + POLICY.cliVersion), 'PREVIEW_WORKFLOW_BUILD_CLI_FORBIDDEN');
  need(lf.includes('vercel@' + PREVIEW_CLI_VERSION), 'PREVIEW_WORKFLOW_CLI_PIN_REQUIRED');
  need(lf.includes('"$RUNNER_TEMP/' + PREVIEW_CLI_INSTALL_DIR + '"'), 'PREVIEW_WORKFLOW_CLI_ISOLATION_REQUIRED');
  need(lf.includes('node scripts/vercel-preview-deploy-contract.mjs deploy'), 'PREVIEW_WORKFLOW_CONTRACT_REQUIRED');
  for (const domain of FORBIDDEN_PRODUCTION_DOMAINS) {
    need(!lf.includes(domain), 'PREVIEW_WORKFLOW_PRODUCTION_DOMAIN_FORBIDDEN');
  }
  need(sha256(lf) === PREVIEW_DEPLOY_WORKFLOW_SHA256, 'PREVIEW_WORKFLOW_CHANGED');
  return {result: 'PASS', targetEnvironment: 'preview', productionAuthorized: false};
}

export function previewContextFromEnvironment(env) {
  need(env.GITHUB_ACTIONS === 'true' && env.RUNNER_ENVIRONMENT === 'github-hosted', 'PREVIEW_HOSTED_ACTIONS_REQUIRED');
  need(env.GITHUB_SERVER_URL === 'https://github.com' && env.GITHUB_REPOSITORY === POLICY.repository, 'PREVIEW_REPOSITORY_MISMATCH');
  need(env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.GITHUB_REF === POLICY.ref, 'PREVIEW_MAIN_DISPATCH_REQUIRED');
  need(gitSha(env.GITHUB_SHA) && env.GITHUB_SHA === env.GITHUB_WORKFLOW_SHA &&
    env.GITHUB_WORKFLOW_REF === POLICY.repository + '/' + PREVIEW_DEPLOY_WORKFLOW + '@' + POLICY.ref,
    'PREVIEW_WORKFLOW_IDENTITY_MISMATCH');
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
    // cliVersion is the attested build CLI recorded in the manifest.
    cliVersion: POLICY.cliVersion,
    previewCliVersion: PREVIEW_CLI_VERSION,
    expectedArtifactSha256: env.EXPECTED_ARTIFACT_SHA256,
  };
}

export function previewMetadata(context, verification, nonce) {
  need(verification?.status === 'GITHUB_SIGNATURE_AND_PACKAGE_VERIFIED' &&
    verification.publicationAuthorized === false &&
    verification.repository === POLICY.repository && verification.workflow === PREBUILT_WORKFLOW &&
    verification.projectId === POLICY.projectId && verification.teamId === POLICY.teamId &&
    verification.environment === 'preview', 'PREVIEW_PROVENANCE_INVALID');
  need(verification.sourceSha === context.sourceSha && gitSha(context.sourceSha) &&
    verification.runId === context.runId && verification.runAttempt === context.runAttempt,
    'PREVIEW_COMMIT_OR_RUN_MISMATCH');
  need(sha256Hex(context.expectedArtifactSha256) &&
    verification.artifactSha256 === context.expectedArtifactSha256, 'PREVIEW_ARTIFACT_DIGEST_MISMATCH');
  need(typeof nonce === 'string' && /^[a-f0-9-]{36}$/.test(nonce), 'PREVIEW_NONCE_INVALID');
  return {
    xandeflixSourceSha: context.sourceSha,
    xandeflixArtifactSha256: verification.artifactSha256,
    xandeflixBuildRunId: context.runId,
    xandeflixBuildRunAttempt: context.runAttempt,
    xandeflixDeploymentNonce: nonce,
    xandeflixPreviewCliVersion: PREVIEW_CLI_VERSION,
  };
}

export function buildPreviewDeployArgs(metadata, globalConfigDir) {
  need(typeof globalConfigDir === 'string' && path.isAbsolute(globalConfigDir),
    'PREVIEW_CLI_CONFIG_ISOLATION_REQUIRED');
  const args = [
    'deploy',
    '--prebuilt',
    '--environment=preview',
    '--json',
    '--yes',
    '--non-interactive',
    '--global-config',
    globalConfigDir,
  ];
  for (const [key, value] of Object.entries(metadata)) args.push('--meta', key + '=' + value);
  assertPreviewOnlyArgs(args);
  return args;
}

export function assertPreviewOnlyArgs(args) {
  need(Array.isArray(args) && args[0] === 'deploy' && args.includes('--prebuilt'), 'PREVIEW_ARGS_INVALID');
  for (const arg of args) {
    const s = String(arg);
    need(!/^--prod\b|^--target(?:=|$)|^--environment=(?!preview$)|^--temporary\b|^--create-if-missing\b|^--token(?:=|$)|^--scope(?:=|$)|^production$|^promote$|^alias$/i.test(s),
      'PREVIEW_PRODUCTION_FLAG_FORBIDDEN');
    for (const domain of FORBIDDEN_PRODUCTION_DOMAINS) {
      need(!s.includes(domain), 'PREVIEW_PRODUCTION_DOMAIN_FORBIDDEN');
    }
  }
  need(args.filter(arg => arg === '--environment=preview').length === 1,
    'PREVIEW_EXPLICIT_ENVIRONMENT_REQUIRED');
  need(args.includes('--json') && args.includes('--non-interactive'), 'PREVIEW_JSON_OUTPUT_REQUIRED');
  return true;
}

// Credential isolation for the native Preview CLI: an explicit allowlist, so
// GH_TOKEN, build tokens and any other job credential are never inherited.
// Project identity uses the official pipeline variables, fixed by policy.
export function previewCliEnvironment(env, isolatedDir) {
  need(typeof env?.VERCEL_TOKEN === 'string' && env.VERCEL_TOKEN.trim(),
    'PREVIEW_DEPLOY_TOKEN_REQUIRED');
  need(typeof isolatedDir === 'string' && path.isAbsolute(isolatedDir),
    'PREVIEW_CLI_CONFIG_ISOLATION_REQUIRED');
  const allowed = ['PATH', 'Path', 'TMPDIR', 'TMP', 'TEMP', 'SystemRoot', 'SYSTEMROOT', 'LANG', 'LC_ALL'];
  const result = Object.fromEntries(
    allowed.filter(key => typeof env[key] === 'string').map(key => [key, env[key]])
  );
  return {
    ...result,
    HOME: isolatedDir,
    USERPROFILE: isolatedDir,
    XDG_CONFIG_HOME: path.join(isolatedDir, '.config'),
    XDG_CACHE_HOME: path.join(isolatedDir, '.cache'),
    XDG_DATA_HOME: path.join(isolatedDir, '.local', 'share'),
    CI: 'true',
    NO_COLOR: '1',
    VERCEL_TELEMETRY_DISABLED: '1',
    DO_NOT_TRACK: '1',
    VERCEL_TOKEN: env.VERCEL_TOKEN,
    VERCEL_ORG_ID: POLICY.teamId,
    VERCEL_PROJECT_ID: POLICY.projectId,
  };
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

const deploymentId = value => typeof value === 'string' && /^dpl_[a-zA-Z0-9]{12,64}$/.test(value);
const domainName = value => typeof value === 'string' && /^[a-z0-9.-]+$/.test(value);
const officialDomain = 'xandeflix.vercel.app';

// Native Vercel 69.10.0 emits an agent JSON envelope in non-interactive
// mode: {status:"ok", deployment:{id,url,productionUrl,readyState,target,
// environment,deploymentApiUrl,...}, message, next}. Anything else, a
// production URL or a custom environment fails closed; the authenticated
// API verification below remains the identity authority.
export function parsePreviewCliDeployment(stdout) {
  let result;
  try { result = JSON.parse(stdout); } catch { throw new PreviewDeployError('PREVIEW_CLI_RESPONSE_INVALID'); }
  const deployment = result?.deployment;
  need(result?.status === 'ok' && deploymentId(deployment?.id), 'PREVIEW_CLI_RESPONSE_INVALID');
  need(deployment.readyState === 'READY', 'PREVIEW_DEPLOYMENT_NOT_READY');
  need(deployment.target === null || deployment.target === 'preview', 'PREVIEW_DEPLOYMENT_TARGET_INVALID');
  need(deployment.environment === 'preview', 'PREVIEW_DEPLOYMENT_ENVIRONMENT_INVALID');
  need(deployment.productionUrl === null, 'PREVIEW_PRODUCTION_URL_FORBIDDEN');
  need(deployment.deploymentApiUrl ===
    'https://api.vercel.com/v13/deployments/' + deployment.id, 'PREVIEW_CLI_RESPONSE_INVALID');
  need(!deployment.error && !deployment.aliasError, 'PREVIEW_CLI_RESPONSE_INVALID');
  return {deploymentId: deployment.id, previewUrl: assertPreviewDeploymentUrl(deployment.url),
    environment: 'preview', previewCliVersion: PREVIEW_CLI_VERSION};
}

// Only authenticated read operations against the fixed API origin. Response
// bodies can include sensitive project settings; they are never logged.
export async function getVercelJson(endpoint, token, fetchImpl = fetch) {
  need(typeof token === 'string' && token.trim(), 'PREVIEW_DEPLOY_TOKEN_REQUIRED');
  const url = new URL(endpoint, 'https://api.vercel.com');
  need(url.origin === 'https://api.vercel.com' && endpoint.startsWith('/'), 'PREVIEW_API_ORIGIN_INVALID');
  url.searchParams.set('teamId', POLICY.teamId);
  let response;
  try {
    response = await fetchImpl(url, {
      method: 'GET', headers: {Authorization: 'Bearer ' + token},
      redirect: 'error', signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new PreviewDeployError('PREVIEW_API_READ_FAILED');
  }
  need(response && Number.isInteger(response.status), 'PREVIEW_API_RESPONSE_INVALID');
  need(response.status !== 401, 'PREVIEW_API_AUTHENTICATION_FAILED');
  need(response.status !== 403, 'PREVIEW_API_AUTHORIZATION_FAILED');
  need(response.ok, 'PREVIEW_API_READ_FAILED');
  let data;
  try { data = await response.json(); } catch { throw new PreviewDeployError('PREVIEW_API_RESPONSE_INVALID'); }
  need(data && typeof data === 'object' && !Array.isArray(data), 'PREVIEW_API_RESPONSE_INVALID');
  return data;
}

export async function readProductionSnapshot(get) {
  const projectEndpoint = '/v9/projects/' + POLICY.projectId;
  const [project, domains, alias] = await Promise.all([
    get(projectEndpoint),
    get(projectEndpoint + '/domains?production=true&limit=100'),
    get('/v4/aliases/' + officialDomain + '?projectId=' + POLICY.projectId),
  ]);
  need(project?.id === POLICY.projectId && project.name === POLICY.projectName &&
    project.link?.type === 'github' && project.link.repo === 'xandeflix-prebuilt',
    'PREVIEW_PROJECT_IDENTITY_MISMATCH');
  // Trust the owning account ID in the authenticated project resource.
  // This stays within the project token's scope even after a team slug rename.
  need(project.accountId === POLICY.teamId, 'PREVIEW_TEAM_MISMATCH');
  need(project.link.org === 'xandeflix2', 'PREVIEW_ACCOUNT_MISMATCH');
  need(Array.isArray(domains?.domains) && domains.pagination?.next === null &&
    domains.domains.every(domain => domainName(domain.name) && domain.projectId === POLICY.projectId),
    'PREVIEW_PRODUCTION_DOMAINS_INCOMPLETE');
  const names = domains.domains.map(domain => domain.name.toLowerCase()).sort();
  need(names.includes(officialDomain), 'PREVIEW_PRODUCTION_DOMAINS_INCOMPLETE');
  need(alias?.alias === officialDomain && alias.projectId === POLICY.projectId &&
    deploymentId(alias.deploymentId), 'PREVIEW_PRODUCTION_ALIAS_INVALID');
  // Query the actual active production deployment, not the latest deployment.
  const production = await get('/v13/deployments/' + alias.deploymentId);
  need(production?.id === alias.deploymentId && production.target === 'production' &&
    production.readyState === 'READY', 'PREVIEW_PRODUCTION_BASELINE_INVALID');
  return {deploymentId: alias.deploymentId, domains: names};
}

// XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01: the real API answers an
// exact-ID listing with limit=1 as a full first page (count=1,
// next=prev=<cursor>) and an empty terminal page for until=<cursor>
// (count=0, next=prev=null). Accept exactly those two shapes, in at most
// two queries; anything else fails closed.
const listingCursor = (value) =>
  value === null || (Number.isSafeInteger(value) && value > 0);
function validateListingPage(page) {
  need(page && typeof page === 'object' && !Array.isArray(page) &&
    Array.isArray(page.deployments) &&
    page.pagination && typeof page.pagination === 'object' &&
    !Array.isArray(page.pagination) &&
    Object.keys(page.pagination).sort().join(',') === 'count,next,prev' &&
    Number.isSafeInteger(page.pagination.count) &&
    page.pagination.count === page.deployments.length &&
    listingCursor(page.pagination.next) && listingCursor(page.pagination.prev),
    'PREVIEW_DEPLOYMENT_LIST_INCOMPLETE');
  return page.pagination;
}
export function exactDeploymentListingCursor(listing, id) {
  const pagination = validateListingPage(listing);
  need(deploymentId(id) && listing.deployments.length === 1 &&
    listing.deployments[0] && typeof listing.deployments[0] === 'object' &&
    listing.deployments[0].uid === id, 'PREVIEW_DEPLOYMENT_LIST_INCOMPLETE');
  // A full first page reports the same cursor as next and prev.
  need(pagination.next === null || pagination.prev === pagination.next,
    'PREVIEW_DEPLOYMENT_LIST_INCOMPLETE');
  return pagination.next;
}
function validateTerminalListingPage(page) {
  const pagination = validateListingPage(page);
  need(page.deployments.length === 0 && pagination.count === 0 &&
    pagination.next === null && pagination.prev === null,
    'PREVIEW_DEPLOYMENT_LIST_INCOMPLETE');
}
export async function readExactDeploymentListing(get, id) {
  need(deploymentId(id), 'PREVIEW_DEPLOYMENT_ID_INVALID');
  const endpoint = '/v7/deployments?projectId=' + POLICY.projectId +
    '&ids=' + id + '&limit=1';
  const first = await get(endpoint);
  const cursor = exactDeploymentListingCursor(first, id);
  if (cursor === null) return first;
  const terminalPage = await get(endpoint + '&until=' + cursor);
  validateTerminalListingPage(terminalPage);
  return {...first, terminalPage};
}

export function assertPreviewDeploymentIdentity(url, details, listing, aliasResponse, metadata, before, after) {
  const host = new URL(assertPreviewDeploymentUrl(url)).hostname;
  need(deploymentId(details?.id) && details.url === host, 'PREVIEW_DEPLOYMENT_ID_INVALID');
  need(details.readyState === 'READY', 'PREVIEW_DEPLOYMENT_NOT_READY');
  need(details.target === null || details.target === 'preview', 'PREVIEW_DEPLOYMENT_TARGET_INVALID');
  need(details.customEnvironment === undefined || details.customEnvironment === null,
    'PREVIEW_DEPLOYMENT_ENVIRONMENT_INVALID');
  need(details.projectId === undefined || details.projectId === POLICY.projectId,
    'PREVIEW_PROJECT_IDENTITY_MISMATCH');
  const listingCursorValue = exactDeploymentListingCursor(listing, details.id);
  if (listingCursorValue === null) {
    need(listing.terminalPage === undefined, 'PREVIEW_DEPLOYMENT_LIST_INCOMPLETE');
  } else {
    validateTerminalListingPage(listing.terminalPage);
  }
  const [record] = listing.deployments;
  need(record.uid === details.id && record.url === host && record.projectId === POLICY.projectId &&
    record.name === POLICY.projectName, 'PREVIEW_PROJECT_IDENTITY_MISMATCH');
  need((record.state === 'READY' || record.readyState === 'READY') &&
    (record.state === undefined || record.state === 'READY') &&
    (record.readyState === undefined || record.readyState === 'READY'), 'PREVIEW_DEPLOYMENT_NOT_READY');
  need(record.target === null || record.target === 'preview', 'PREVIEW_DEPLOYMENT_TARGET_INVALID');
  need(record.customEnvironment === undefined || record.customEnvironment === null,
    'PREVIEW_DEPLOYMENT_ENVIRONMENT_INVALID');
  need(record.prebuilt === true, 'PREVIEW_DEPLOYMENT_NOT_PREBUILT');
  need(gitSha(metadata?.xandeflixSourceSha) && sha256Hex(metadata.xandeflixArtifactSha256) &&
    positive(metadata.xandeflixBuildRunId) && positive(metadata.xandeflixBuildRunAttempt) &&
    typeof metadata.xandeflixDeploymentNonce === 'string' && /^[a-f0-9-]{36}$/.test(metadata.xandeflixDeploymentNonce),
    'PREVIEW_DEPLOYMENT_PROVENANCE_INVALID');
  need(record.meta && typeof record.meta === 'object', 'PREVIEW_DEPLOYMENT_PROVENANCE_INVALID');
  need(record.meta.xandeflixSourceSha === metadata.xandeflixSourceSha, 'PREVIEW_DEPLOYMENT_COMMIT_MISMATCH');
  // If Vercel supplies native Git metadata, it must agree with the attested commit.
  const gitMetadata = [record.meta.githubCommitSha, record.meta.gitCommitSha, record.gitSource?.sha, details.gitSource?.sha];
  need(gitMetadata.every(value => value === undefined || value === null || value === metadata.xandeflixSourceSha),
    'PREVIEW_DEPLOYMENT_COMMIT_MISMATCH');
  need(record.meta.xandeflixArtifactSha256 === metadata.xandeflixArtifactSha256, 'PREVIEW_DEPLOYMENT_ARTIFACT_MISMATCH');
  need(metadata.xandeflixPreviewCliVersion === PREVIEW_CLI_VERSION,
    'PREVIEW_DEPLOYMENT_PROVENANCE_INVALID');
  for (const key of ['xandeflixBuildRunId', 'xandeflixBuildRunAttempt', 'xandeflixDeploymentNonce',
    'xandeflixPreviewCliVersion']) {
    need(record.meta[key] === metadata[key], 'PREVIEW_DEPLOYMENT_PROVENANCE_INVALID');
  }
  need(Array.isArray(details.alias) && details.alias.every(domainName) &&
    Array.isArray(aliasResponse?.aliases) && aliasResponse.aliases.every(entry => domainName(entry.alias)),
    'PREVIEW_DEPLOYMENT_ALIASES_INCOMPLETE');
  need(before?.deploymentId && after?.deploymentId && Array.isArray(before.domains) &&
    Array.isArray(after.domains), 'PREVIEW_PRODUCTION_BASELINE_INVALID');
  need(before.deploymentId === after.deploymentId && details.id !== before.deploymentId &&
    JSON.stringify(before.domains) === JSON.stringify(after.domains), 'PREVIEW_PRODUCTION_CHANGED');
  const forbidden = new Set([...FORBIDDEN_PRODUCTION_DOMAINS, ...before.domains, ...after.domains]);
  const aliases = [...details.alias, ...aliasResponse.aliases.map(entry => entry.alias)];
  need(!aliases.some(alias => forbidden.has(alias.toLowerCase())), 'PREVIEW_PRODUCTION_DOMAIN_FORBIDDEN');
  return {deploymentId: details.id, productionDeploymentId: after.deploymentId, previewUrl: url,
    artifactSha256: metadata.xandeflixArtifactSha256, sourceSha: metadata.xandeflixSourceSha};
}

export async function verifyPreviewDeployment(get, cliDeployment, metadata, before) {
  need(deploymentId(cliDeployment?.deploymentId), 'PREVIEW_DEPLOYMENT_ID_INVALID');
  const {deploymentId: id, previewUrl} = cliDeployment;
  const host = new URL(assertPreviewDeploymentUrl(previewUrl)).hostname;
  const details = await get('/v13/deployments/' + id + '?withGitRepoInfo=true');
  need(details?.id === id && details.url === host, 'PREVIEW_DEPLOYMENT_ID_INVALID');
  const [listing, aliases, after] = await Promise.all([
    readExactDeploymentListing(get, details.id),
    get('/v2/deployments/' + details.id + '/aliases'),
    readProductionSnapshot(get),
  ]);
  return assertPreviewDeploymentIdentity(previewUrl, details, listing, aliases, metadata, before, after);
}

export function createPreviewStage(root, runnerTemp) {
  need(typeof runnerTemp === 'string' && path.isAbsolute(runnerTemp), 'PREVIEW_STAGE_LOCATION_INVALID');
  const temporary = fs.realpathSync(runnerTemp);
  const relative = path.relative(fs.realpathSync(root), temporary);
  need(relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative),
    'PREVIEW_STAGE_LOCATION_INVALID');
  // The CLI must not inherit Git metadata from the dispatch checkout.
  return fs.mkdtempSync(path.join(temporary, 'xandeflix-preview-'));
}

const NATIVE_CLI_TARGETS = Object.freeze({
  'linux-x64': 'linux-x64',
  'linux-arm64': 'linux-arm64',
  'darwin-x64': 'darwin-x64',
  'darwin-arm64': 'darwin-arm64',
  'win32-x64': 'win32-x64',
  'win32-arm64': 'win32-arm64',
});

export function previewNativeCliTarget(platform = process.platform, arch = process.arch) {
  const target = NATIVE_CLI_TARGETS[platform + '-' + arch];
  need(target, 'PREVIEW_NATIVE_CLI_PLATFORM_UNSUPPORTED');
  return target;
}

// Resolve only the pinned native binary. The JS launcher, its cli-support
// fallback and any late binary download are deliberately not used.
export function resolvePreviewCli(runnerTemp, platform = process.platform, arch = process.arch) {
  need(typeof runnerTemp === 'string' && path.isAbsolute(runnerTemp), 'PREVIEW_CLI_REQUIRED');
  const target = previewNativeCliTarget(platform, arch);
  const modules = path.join(runnerTemp, PREVIEW_CLI_INSTALL_DIR, 'node_modules');
  const readPackage = (dir, code) => {
    let pkg;
    try { pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')); }
    catch { throw new PreviewDeployError(code); }
    return pkg;
  };
  const launcher = readPackage(path.join(modules, 'vercel'), 'PREVIEW_CLI_REQUIRED');
  need(launcher.name === 'vercel' && launcher.version === PREVIEW_CLI_VERSION,
    'PREVIEW_CLI_VERSION_MISMATCH');
  const packageName = '@vercel/vc-native-' + target;
  const nativeDir = path.join(modules, '@vercel', 'vc-native-' + target);
  const native = readPackage(nativeDir, 'PREVIEW_NATIVE_CLI_REQUIRED');
  need(native.name === packageName && native.version === PREVIEW_CLI_VERSION,
    'PREVIEW_NATIVE_CLI_VERSION_MISMATCH');
  const binary = path.join(nativeDir, 'bin', platform === 'win32' ? 'vercel.exe' : 'vercel');
  let stat;
  try { stat = fs.lstatSync(binary); } catch { throw new PreviewDeployError('PREVIEW_NATIVE_CLI_REQUIRED'); }
  need(stat.isFile() && !stat.isSymbolicLink(), 'PREVIEW_NATIVE_CLI_REQUIRED');
  return {binary, packageName, target, version: PREVIEW_CLI_VERSION};
}

export function parsePreviewCliVersion(stdout, stderr) {
  need(String(stdout || '').trim() === PREVIEW_CLI_VERSION, 'PREVIEW_CLI_VERSION_MISMATCH');
  need(String(stderr || '').includes('Vercel CLI ' + PREVIEW_CLI_VERSION + ' (native)'),
    'PREVIEW_NATIVE_CLI_REQUIRED');
  return PREVIEW_CLI_VERSION;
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
  const {expectedArtifactSha256, previewCliVersion, ...attestContext} = context;
  need(previewCliVersion === PREVIEW_CLI_VERSION && attestContext.cliVersion === POLICY.cliVersion,
    'PREVIEW_CLI_VERSION_MISMATCH');
  const verification = verifyAttestation(archivePath, bundlePath, attestContext);
  const metadata = previewMetadata(context, verification, randomUUID());
  const get = endpoint => getVercelJson(endpoint, process.env.VERCEL_TOKEN);
  const before = await readProductionSnapshot(get);

  const cli = resolvePreviewCli(process.env.RUNNER_TEMP);
  const stageDir = createPreviewStage(root, process.env.RUNNER_TEMP);
  const configDir = fs.mkdtempSync(path.join(fs.realpathSync(process.env.RUNNER_TEMP),
    'xandeflix-preview-config-'));
  // Prove the native binary identity before the real credential reaches it.
  const versionEnv = previewCliEnvironment(process.env, configDir);
  delete versionEnv.VERCEL_TOKEN;
  const versionRun = spawnSync(cli.binary, ['--version'], {
    cwd: stageDir,
    encoding: 'utf8',
    timeout: 60 * 1000,
    env: versionEnv,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  need(!versionRun.error && versionRun.status === 0, 'PREVIEW_NATIVE_CLI_REQUIRED');
  parsePreviewCliVersion(versionRun.stdout, versionRun.stderr);
  const extracted = extractVerifiedPrebuiltTar(fs.readFileSync(archivePath), stageDir, context);
  const args = buildPreviewDeployArgs(metadata, configDir);
  const output = execFileSync(cli.binary, args, {
    cwd: stageDir,
    encoding: 'utf8',
    timeout: 10 * 60 * 1000,
    maxBuffer: 8 * 1024 * 1024,
    env: previewCliEnvironment(process.env, configDir),
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  const cliDeployment = parsePreviewCliDeployment(output);
  const identity = await verifyPreviewDeployment(get, cliDeployment, metadata, before);
  console.log(JSON.stringify({
    result: 'PASS',
    gate: PREVIEW_DEPLOY_GATE,
    environment: 'preview',
    productionAuthorized: false,
    projectId: POLICY.projectId,
    teamId: POLICY.teamId,
    buildCliVersion: POLICY.cliVersion,
    previewCliVersion: PREVIEW_CLI_VERSION,
    sourceSha: context.sourceSha,
    artifactSha256: extracted.artifactSha256,
    ...identity,
  }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e instanceof PreviewDeployError || e instanceof PrebuiltError ? e.code : 'PREVIEW_FAIL_CLOSED');
    process.exitCode = 1;
  });
}
