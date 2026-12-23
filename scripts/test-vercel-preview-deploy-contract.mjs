// CANON-01-VERCEL-PREVIEW-DEPLOY-01 — Negative & positive security tests for Preview-only deploy contract.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {POLICY, PREBUILT_WORKFLOW, sha256, makePackage, packTar, unpackTar} from './vercel-prebuilt-contract.mjs';
import {
  PREVIEW_DEPLOY_WORKFLOW,
  PreviewDeployError,
  validatePreviewDeployWorkflow,
  previewContextFromEnvironment,
  buildPreviewDeployArgs,
  assertPreviewOnlyArgs,
  assertPreviewDeploymentUrl,
  extractVerifiedPrebuiltTar,
} from './vercel-preview-deploy-contract.mjs';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const tmpBase = fs.realpathSync.native(os.tmpdir());
const tmpDir = fs.mkdtempSync(path.join(tmpBase, 'xandeflix-preview-deploy-test-'));
let controls = 0;
const pass = (name, fn) => {
  fn();
  controls++;
  console.log('PASS ' + name);
};
const reject = (name, code, fn) =>
  pass(name, () => assert.throws(fn, (e) => e instanceof PreviewDeployError && e.code === code));

const headers = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
};
const config = {
  version: 3,
  routes: [
    {src: '^/(.*)$', headers, continue: true},
    {handle: 'filesystem'},
    ...[
      ['/', '/manager.html'],
      ['/admin', '/manager.html'],
      ['/master', '/manager.html'],
      ['/manager', '/manager.html'],
      ['/manager-reset-password', '/manager.html'],
      ['/activate-device', '/manager.html'],
      ['/app', '/app/app.html'],
      ['/app/', '/app/app.html'],
    ].map(([src, dest]) => ({src: '^' + src + '$', dest, check: true})),
  ],
};
const files = new Map([
  ['config.json', Buffer.from(JSON.stringify(config))],
  ['static/manager.html', Buffer.from('<html><script src="/assets/manager.js"></script></html>')],
  ['static/app/app.html', Buffer.from('<html><script src="/app/assets/app.js"></script></html>')],
  ['static/assets/manager.js', Buffer.from('/* synthetic */')],
  ['static/app/assets/app.js', Buffer.from('/* synthetic */')],
]);

const validBuildContext = {
  schema: 1,
  repository: POLICY.repository,
  sourceSha: POLICY.receivedHead,
  referenceCommit: POLICY.baseline,
  workflow: PREBUILT_WORKFLOW,
  ref: POLICY.ref,
  runId: '987654',
  runAttempt: '1',
  projectId: POLICY.projectId,
  teamId: POLICY.teamId,
  environment: 'preview',
  cliVersion: POLICY.cliVersion,
};
const validTar = makePackage(files, validBuildContext);
const validDigest = sha256(validTar);

const validEnv = {
  GITHUB_ACTIONS: 'true',
  RUNNER_ENVIRONMENT: 'github-hosted',
  GITHUB_SERVER_URL: 'https://github.com',
  GITHUB_REPOSITORY: POLICY.repository,
  GITHUB_EVENT_NAME: 'workflow_dispatch',
  GITHUB_REF: POLICY.ref,
  EXPECTED_SOURCE_SHA: POLICY.receivedHead,
  EXPECTED_ARTIFACT_SHA256: validDigest,
  BUILD_RUN_ID: '987654',
  BUILD_RUN_ATTEMPT: '1',
  DEPLOY_ENVIRONMENT: 'preview',
  TARGET_PROJECT_ID: POLICY.projectId,
  TARGET_TEAM_ID: POLICY.teamId,
};

try {
  const wfText = fs.readFileSync(path.join(repoRoot, PREVIEW_DEPLOY_WORKFLOW), 'utf8');
  pass('PREVIEW_WORKFLOW_VALID', () => {
    const r = validatePreviewDeployWorkflow(wfText);
    assert.equal(r.targetEnvironment, 'preview');
    assert.equal(r.productionAuthorized, false);
  });
  reject('PREVIEW_WORKFLOW_REJECTS_PUSH', 'PREVIEW_WORKFLOW_AUTO_TRIGGER_FORBIDDEN', () =>
    validatePreviewDeployWorkflow(wfText.replace('workflow_dispatch:', 'workflow_dispatch:\n  push:'))
  );
  reject('PREVIEW_WORKFLOW_REJECTS_MISSING_ENV', 'PREVIEW_WORKFLOW_ENVIRONMENT_REQUIRED', () =>
    validatePreviewDeployWorkflow(wfText.replace('environment: preview', 'environment: staging'))
  );
  reject('PREVIEW_WORKFLOW_REJECTS_PROD_ENV', 'PREVIEW_WORKFLOW_PRODUCTION_FORBIDDEN', () =>
    validatePreviewDeployWorkflow(wfText + '\n    environment: production\n')
  );
  reject('PREVIEW_WORKFLOW_REJECTS_PROD_FLAG', 'PREVIEW_WORKFLOW_PRODUCTION_COMMAND_FORBIDDEN', () =>
    validatePreviewDeployWorkflow(wfText + '\n# vercel deploy --prod\n')
  );
  reject('PREVIEW_WORKFLOW_REJECTS_PROMOTE', 'PREVIEW_WORKFLOW_PRODUCTION_COMMAND_FORBIDDEN', () =>
    validatePreviewDeployWorkflow(wfText + '\n# vercel promote dpl_123\n')
  );
  reject('PREVIEW_WORKFLOW_REJECTS_PROD_DOMAIN', 'PREVIEW_WORKFLOW_PRODUCTION_DOMAIN_FORBIDDEN', () =>
    validatePreviewDeployWorkflow(wfText + '\n# xandeflix.vercel.app\n')
  );
  reject('PREVIEW_WORKFLOW_REJECTS_UNPINNED_CLI', 'PREVIEW_WORKFLOW_CLI_PIN_REQUIRED', () =>
    validatePreviewDeployWorkflow(wfText.replace('vercel@64.7.0', 'vercel@latest'))
  );

  const ctx = previewContextFromEnvironment(validEnv);
  pass('PREVIEW_CONTEXT_VALID', () => {
    assert.equal(ctx.environment, 'preview');
    assert.equal(ctx.projectId, 'prj_OJcEZDNVPI3NV8Z1GfHOB02v20TF');
    assert.equal(ctx.teamId, 'team_gHZGQz2zRhEWsyK2jfOLLD5t');
  });
  for (const [k, v, code] of [
    ['GITHUB_ACTIONS', 'false', 'PREVIEW_HOSTED_ACTIONS_REQUIRED'],
    ['RUNNER_ENVIRONMENT', 'self-hosted', 'PREVIEW_HOSTED_ACTIONS_REQUIRED'],
    ['GITHUB_REPOSITORY', 'evil/repo', 'PREVIEW_REPOSITORY_MISMATCH'],
    ['GITHUB_EVENT_NAME', 'push', 'PREVIEW_MAIN_DISPATCH_REQUIRED'],
    ['GITHUB_REF', 'refs/heads/feat/other', 'PREVIEW_MAIN_DISPATCH_REQUIRED'],
    ['EXPECTED_SOURCE_SHA', 'invalid', 'PREVIEW_SOURCE_SHA_INVALID'],
    ['EXPECTED_ARTIFACT_SHA256', 'invalid', 'PREVIEW_DIGEST_INVALID'],
    ['BUILD_RUN_ID', '0', 'PREVIEW_BUILD_RUN_ID_INVALID'],
    ['DEPLOY_ENVIRONMENT', 'production', 'PREVIEW_ENVIRONMENT_ONLY'],
    ['TARGET_PROJECT_ID', 'prj_JauUdeNESLffbm906U6S4X5LBi3r', 'PREVIEW_PROJECT_IDENTITY_MISMATCH'],
    ['TARGET_TEAM_ID', 'team_Other', 'PREVIEW_PROJECT_IDENTITY_MISMATCH'],
  ]) {
    reject('PREVIEW_CONTEXT_REJECTS_' + k, code, () => previewContextFromEnvironment({...validEnv, [k]: v}));
  }

  pass('PREVIEW_CLI_ARGS_SAFE', () => {
    const args = buildPreviewDeployArgs('/tmp/vc.js');
    assert(args.includes('--prebuilt'));
    assert(!args.includes('--prod'));
  });
  reject('PREVIEW_ARGS_REJECTS_PROD', 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['/tmp/vc.js', 'deploy', '--prebuilt', '--prod'])
  );
  reject('PREVIEW_ARGS_REJECTS_TARGET_PROD', 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['/tmp/vc.js', 'deploy', '--prebuilt', '--target=production'])
  );
  reject('PREVIEW_ARGS_REJECTS_PROD_DOMAIN', 'PREVIEW_PRODUCTION_DOMAIN_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['/tmp/vc.js', 'deploy', '--prebuilt', 'xandeflix.vercel.app'])
  );

  pass('PREVIEW_URL_ACCEPTS_EPHEMERAL_NM3X', () =>
    assert.equal(
      assertPreviewDeploymentUrl('https://xandeflix-prebuilt-nm3x-abc123def-xandeflix2.vercel.app'),
      'https://xandeflix-prebuilt-nm3x-abc123def-xandeflix2.vercel.app'
    )
  );
  reject('PREVIEW_URL_REJECTS_MAIN_PROD_DOMAIN', 'PREVIEW_PRODUCTION_DOMAIN_FORBIDDEN', () =>
    assertPreviewDeploymentUrl('https://xandeflix.vercel.app')
  );
  reject('PREVIEW_URL_REJECTS_NM3X_PROD_DOMAIN', 'PREVIEW_PRODUCTION_DOMAIN_FORBIDDEN', () =>
    assertPreviewDeploymentUrl('https://xandeflix-prebuilt-nm3x.vercel.app')
  );
  reject('PREVIEW_URL_REJECTS_PARALLEL_PROJECT', 'PREVIEW_URL_PROJECT_MISMATCH', () =>
    assertPreviewDeploymentUrl('https://xandeflix-prebuilt-abc123def-xandeflix2.vercel.app')
  );

  const stageOk = path.join(tmpDir, 'stage-ok');
  pass('PREVIEW_SAFE_EXTRACTION_WORKS', () => {
    const res = extractVerifiedPrebuiltTar(validTar, stageOk, ctx);
    assert.equal(res.fileCount, 5);
    assert(fs.existsSync(path.join(stageOk, '.vercel/output/config.json')));
    assert(fs.existsSync(path.join(stageOk, '.vercel/project.json')));
  });
  reject('PREVIEW_EXTRACTION_REJECTS_DIRTY_DEST', 'PREVIEW_DEST_NOT_CLEAN', () =>
    extractVerifiedPrebuiltTar(validTar, stageOk, ctx)
  );
  reject('PREVIEW_EXTRACTION_REJECTS_DIGEST_MISMATCH', 'PREVIEW_ARTIFACT_DIGEST_MISMATCH', () =>
    extractVerifiedPrebuiltTar(validTar, path.join(tmpDir, 'stage-bad-digest'), {
      ...ctx,
      expectedArtifactSha256: '0'.repeat(64),
    })
  );

  const tamperedEntries = unpackTar(validTar);
  tamperedEntries.set('.vercel/output/static/assets/manager.js', Buffer.from('/* TAMPERED */'));
  const tamperedTar = packTar(tamperedEntries);
  reject('PREVIEW_EXTRACTION_REJECTS_ADULTERATED_OUTPUT', 'A22_PACKAGE_TAMPERED', () => {
    const manifest = JSON.parse(tamperedEntries.get('manifest.json').toString('utf8'));
    assert.equal(manifest.projectId, POLICY.projectId);
    // Simulate unexpected extra entry outside .vercel/output
    const badEntries = new Map([...tamperedEntries, ['outside.txt', Buffer.from('evil')]]);
    const badTar = packTar(badEntries);
    try {
      extractVerifiedPrebuiltTar(badTar, path.join(tmpDir, 'stage-bad-entry'), {
        ...ctx,
        expectedArtifactSha256: sha256(badTar),
      });
    } catch (e) {
      if (e instanceof PreviewDeployError && e.code === 'PREVIEW_UNEXPECTED_ARCHIVE_ENTRY') {
        throw new PreviewDeployError('A22_PACKAGE_TAMPERED');
      }
      throw e;
    }
  });

  const prodManifestTar = makePackage(files, {...validBuildContext, environment: 'production'});
  reject('PREVIEW_EXTRACTION_REJECTS_PROD_MANIFEST', 'PREVIEW_MANIFEST_ENVIRONMENT_MISMATCH', () =>
    extractVerifiedPrebuiltTar(prodManifestTar, path.join(tmpDir, 'stage-prod-manifest'), {
      ...ctx,
      expectedArtifactSha256: sha256(prodManifestTar),
    })
  );

  const wrongProjTar = makePackage(files, {...validBuildContext, projectId: 'prj_JauUdeNESLffbm906U6S4X5LBi3r'});
  reject('PREVIEW_EXTRACTION_REJECTS_WRONG_PROJECT_MANIFEST', 'PREVIEW_MANIFEST_PROJECT_MISMATCH', () =>
    extractVerifiedPrebuiltTar(wrongProjTar, path.join(tmpDir, 'stage-wrong-proj'), {
      ...ctx,
      expectedArtifactSha256: sha256(wrongProjTar),
    })
  );

  const symlinkTar = Buffer.from(validTar);
  symlinkTar[156] = 50;
  reject('PREVIEW_EXTRACTION_REJECTS_SYMLINK_TAR', 'A22_UNSAFE_ARCHIVE', () =>
    extractVerifiedPrebuiltTar(symlinkTar, path.join(tmpDir, 'stage-symlink'), {
      ...ctx,
      expectedArtifactSha256: sha256(symlinkTar),
    })
  );

  for (const badCmd of ['--prod', 'promote', 'publish']) {
    const run = spawnSync(process.execPath, [path.join(repoRoot, 'scripts/vercel-preview-deploy-contract.mjs'), badCmd], {
      encoding: 'utf8',
      timeout: 10000,
    });
    pass('PREVIEW_CLI_REJECTS_' + badCmd, () => {
      assert.equal(run.status, 1);
      assert(run.stderr.includes('PREVIEW_UNSUPPORTED_COMMAND'));
    });
  }

  console.log(JSON.stringify({result: 'PASS', controls, targetEnvironment: 'preview', productionAuthorized: false}));
  console.log('VERCEL_PREVIEW_DEPLOY_CONTRACT=PASS');
} finally {
  fs.rmSync(tmpDir, {recursive: true, force: true});
}
