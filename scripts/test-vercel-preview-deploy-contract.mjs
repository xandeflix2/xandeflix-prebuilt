// CANON-01-VERCEL-PREVIEW-DEPLOY-01 — Negative & positive security tests for Preview-only deploy contract.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {POLICY, PREBUILT_WORKFLOW, sha256, makePackage, packTar, unpackTar} from './vercel-prebuilt-contract.mjs';
import {
  PREVIEW_CLI_VERSION,
  PREVIEW_DEPLOY_WORKFLOW,
  PreviewDeployError,
  validatePreviewDeployWorkflow,
  previewContextFromEnvironment,
  buildPreviewDeployArgs,
  assertPreviewOnlyArgs,
  assertPreviewDeploymentUrl,
  extractVerifiedPrebuiltTar,
  previewMetadata,
  getVercelJson,
  readProductionSnapshot,
  assertPreviewDeploymentIdentity,
  exactDeploymentListingCursor,
  readExactDeploymentListing,
  verifyPreviewDeployment,
  parsePreviewCliDeployment,
  createPreviewStage,
  previewCliEnvironment,
  previewNativeCliTarget,
  resolvePreviewCli,
  parsePreviewCliVersion,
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
// XANDEFLIX-VERCEL-A22-ROUTE-FIX-01: structure captured from the real
// Vercel CLI 64.7.0 output (config.json SHA-256
// 7012a07d38e9d63e98dbb0a444ea9638a127586c97e6481d14fb6738f760259f).
// Synthetic, explicitly UNATTESTED fixture; static files are fake.
const config = {
  version: 3,
  routes: [
    {src: '^(?:/(.*))$', headers, continue: true},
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
    {handle: 'error'},
    {status: 404, src: '^(?!/api).*$', dest: '/404.html'},
  ],
  framework: {slug: 'vite', version: '6.4.6'},
  crons: [],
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
  GITHUB_SHA: POLICY.receivedHead,
  GITHUB_WORKFLOW_SHA: POLICY.receivedHead,
  GITHUB_WORKFLOW_REF: POLICY.repository + '/' + PREVIEW_DEPLOY_WORKFLOW + '@' + POLICY.ref,
  EXPECTED_SOURCE_SHA: POLICY.receivedHead,
  EXPECTED_ARTIFACT_SHA256: validDigest,
  BUILD_RUN_ID: '987654',
  BUILD_RUN_ATTEMPT: '1',
  DEPLOY_ENVIRONMENT: 'preview',
  TARGET_PROJECT_ID: POLICY.projectId,
  TARGET_TEAM_ID: POLICY.teamId,
};

const verification = {
  status: 'GITHUB_SIGNATURE_AND_PACKAGE_VERIFIED', publicationAuthorized: false,
  repository: POLICY.repository, workflow: PREBUILT_WORKFLOW, projectId: POLICY.projectId,
  teamId: POLICY.teamId, environment: 'preview', sourceSha: validEnv.EXPECTED_SOURCE_SHA,
  runId: validEnv.BUILD_RUN_ID, runAttempt: validEnv.BUILD_RUN_ATTEMPT, artifactSha256: validDigest,
};
const metadata = previewMetadata(previewContextFromEnvironment(validEnv), verification, '00000000-0000-4000-8000-000000000000');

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
    validatePreviewDeployWorkflow(wfText.replace('vercel@69.10.0', 'vercel@latest'))
  );

  reject('PREVIEW_WORKFLOW_REJECTS_BUILD_CLI', 'PREVIEW_WORKFLOW_BUILD_CLI_FORBIDDEN', () =>
    validatePreviewDeployWorkflow(wfText.replace('vercel@69.10.0', 'vercel@64.7.0'))
  );

  const ctx = previewContextFromEnvironment(validEnv);
  pass('PREVIEW_CONTEXT_VALID', () => {
    assert.equal(ctx.cliVersion, '64.7.0');
    assert.equal(ctx.previewCliVersion, PREVIEW_CLI_VERSION);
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

  const configDir = path.join(tmpDir, 'preview-config');
  pass('PREVIEW_CLI_ARGS_SAFE', () => {
    const args = buildPreviewDeployArgs(metadata, configDir);
    assert.equal(args[0], 'deploy');
    assert(args.includes('--environment=preview'));
    assert(args.includes('--json') && args.includes('--non-interactive'));
    assert(args.includes('xandeflixArtifactSha256=' + validDigest));
    assert(args.includes('xandeflixPreviewCliVersion=' + PREVIEW_CLI_VERSION));
    assert(args.includes('--prebuilt'));
    assert(!args.includes('--prod') && !args.some(arg => arg.startsWith('--target')));
    assert(!args.some(arg => arg.startsWith('--scope') || arg.startsWith('--token')));
  });
  reject('PREVIEW_ARGS_REJECTS_PROD', 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['deploy', '--prebuilt', '--environment=preview', '--json', '--non-interactive', '--prod'])
  );
  reject('PREVIEW_ARGS_REJECTS_DEPRECATED_TARGET', 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['deploy', '--prebuilt', '--target=preview', '--json', '--non-interactive'])
  );
  reject('PREVIEW_ARGS_REJECTS_ENVIRONMENT_PROD', 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['deploy', '--prebuilt', '--environment=production', '--json', '--non-interactive'])
  );
  reject('PREVIEW_ARGS_REJECTS_TEMPORARY', 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['deploy', '--prebuilt', '--environment=preview', '--json', '--non-interactive', '--temporary'])
  );
  reject('PREVIEW_ARGS_REJECTS_CREATE_IF_MISSING', 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['deploy', '--prebuilt', '--environment=preview', '--json', '--non-interactive', '--create-if-missing'])
  );
  reject('PREVIEW_ARGS_REJECTS_TOKEN_FLAG', 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['deploy', '--prebuilt', '--environment=preview', '--json', '--non-interactive', '--token=synthetic'])
  );
  reject('PREVIEW_ARGS_REJECTS_SCOPE', 'PREVIEW_PRODUCTION_FLAG_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['deploy', '--prebuilt', '--environment=preview', '--json', '--non-interactive', '--scope', POLICY.teamId])
  );
  reject('PREVIEW_ARGS_REJECTS_PROD_DOMAIN', 'PREVIEW_PRODUCTION_DOMAIN_FORBIDDEN', () =>
    assertPreviewOnlyArgs(['deploy', '--prebuilt', '--environment=preview', '--json', '--non-interactive', 'xandeflix.vercel.app'])
  );
  pass('PREVIEW_CLI_ENVIRONMENT_ISOLATES_CREDENTIALS', () => {
    const env = previewCliEnvironment({
      PATH: '/usr/bin', HOME: '/home/runner', VERCEL_TOKEN: 'synthetic-preview',
      GH_TOKEN: 'synthetic-gh', GITHUB_TOKEN: 'synthetic-github',
      VERCEL_BUILD_READ_TOKEN: 'synthetic-build', VERCEL_ORG_ID: 'team_wrong',
      VERCEL_PROJECT_ID: 'prj_wrong',
    }, configDir);
    assert.equal(env.VERCEL_TOKEN, 'synthetic-preview');
    assert.equal(env.VERCEL_ORG_ID, POLICY.teamId);
    assert.equal(env.VERCEL_PROJECT_ID, POLICY.projectId);
    assert.equal(env.HOME, configDir);
    assert.equal(env.GH_TOKEN, undefined);
    assert.equal(env.GITHUB_TOKEN, undefined);
    assert.equal(env.VERCEL_BUILD_READ_TOKEN, undefined);
  });
  pass('PREVIEW_NATIVE_CLI_TARGETS', () => {
    assert.equal(previewNativeCliTarget('linux', 'x64'), 'linux-x64');
    assert.equal(previewNativeCliTarget('win32', 'x64'), 'win32-x64');
    assert.equal(parsePreviewCliVersion(PREVIEW_CLI_VERSION + '\n',
      'Vercel CLI ' + PREVIEW_CLI_VERSION + ' (native)\n'), PREVIEW_CLI_VERSION);
  });
  reject('PREVIEW_NATIVE_CLI_REJECTS_UNSUPPORTED_PLATFORM',
    'PREVIEW_NATIVE_CLI_PLATFORM_UNSUPPORTED', () => previewNativeCliTarget('freebsd', 'x64'));
  reject('PREVIEW_NATIVE_CLI_REJECTS_JS_BANNER', 'PREVIEW_NATIVE_CLI_REQUIRED', () =>
    parsePreviewCliVersion(PREVIEW_CLI_VERSION, 'Vercel CLI ' + PREVIEW_CLI_VERSION));
  const cliFixture = path.join(tmpDir, 'runner-temp');
  const nativeModules = path.join(cliFixture, 'xandeflix-vercel-preview', 'node_modules');
  fs.mkdirSync(path.join(nativeModules, 'vercel'), {recursive: true});
  fs.writeFileSync(path.join(nativeModules, 'vercel', 'package.json'),
    JSON.stringify({name: 'vercel', version: PREVIEW_CLI_VERSION}));
  const nativeDir = path.join(nativeModules, '@vercel', 'vc-native-linux-x64');
  fs.mkdirSync(path.join(nativeDir, 'bin'), {recursive: true});
  fs.writeFileSync(path.join(nativeDir, 'package.json'),
    JSON.stringify({name: '@vercel/vc-native-linux-x64', version: PREVIEW_CLI_VERSION}));
  fs.writeFileSync(path.join(nativeDir, 'bin', 'vercel'), 'synthetic native fixture');
  pass('PREVIEW_NATIVE_CLI_RESOLVES_PINNED_PACKAGE', () => {
    const resolved = resolvePreviewCli(cliFixture, 'linux', 'x64');
    assert.equal(resolved.version, PREVIEW_CLI_VERSION);
    assert.equal(resolved.packageName, '@vercel/vc-native-linux-x64');
    assert(resolved.binary.endsWith(path.join('bin', 'vercel')));
  });
  reject('PREVIEW_NATIVE_CLI_REJECTS_MISSING_PACKAGE', 'PREVIEW_NATIVE_CLI_REQUIRED', () =>
    resolvePreviewCli(cliFixture, 'win32', 'x64'));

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

  // Fixture responses are synthetic; real deployment is never invoked by tests.
  const previewUrl = 'https://xandeflix-prebuilt-nm3x-abc123def-xandeflix2.vercel.app';
  const host = new URL(previewUrl).hostname;
  const id = 'dpl_1234567890abcdef';
  const previousId = 'dpl_0987654321abcdef';
  const details = {id, url: host, target: null, readyState: 'READY', alias: []};
  const record = {uid: id, url: host, name: POLICY.projectName, projectId: POLICY.projectId,
    target: null, state: 'READY', prebuilt: true, meta: metadata};
  const listing = value => ({deployments: [value], pagination: {count: 1, next: null, prev: null}});
  // Real API shape homologated by the owner (workflow 51610874255): a full
  // first page for limit=1, then an empty terminal page for until=<cursor>.
  const realCursor = 1798124774034;
  const realFirstPage = {deployments: [record],
    pagination: {count: 1, next: realCursor, prev: realCursor}};
  const realTerminalPage = {deployments: [], pagination: {count: 0, next: null, prev: null}};
  const aliasResponse = {aliases: []};
  const production = {deploymentId: previousId, domains: ['xandeflix.vercel.app']};
  const check = (d = details, r = record, a = aliasResponse, after = production) =>
    assertPreviewDeploymentIdentity(previewUrl, d, listing(r), a, metadata, production, after);
  pass('PREVIEW_API_IDENTITY_ACCEPTED', () => assert.equal(check().deploymentId, id));
  reject('PREVIEW_API_WRONG_PROJECT','PREVIEW_PROJECT_IDENTITY_MISMATCH',()=>check(details,{...record,projectId:'prj_different'}));
  reject('PREVIEW_API_NOT_READY','PREVIEW_DEPLOYMENT_NOT_READY',()=>check({...details,readyState:'ERROR'}));
  reject('PREVIEW_API_COMMIT_MISMATCH','PREVIEW_DEPLOYMENT_COMMIT_MISMATCH',()=>check(details,{...record,meta:{...metadata,xandeflixSourceSha:'0'.repeat(40)}}));
  reject('PREVIEW_API_NATIVE_GIT_COMMIT_MISMATCH','PREVIEW_DEPLOYMENT_COMMIT_MISMATCH',
    ()=>check(details,{...record,gitSource:{sha:'0'.repeat(40)}}));
  reject('PREVIEW_API_ARTIFACT_MISMATCH','PREVIEW_DEPLOYMENT_ARTIFACT_MISMATCH',()=>check(details,{...record,meta:{...metadata,xandeflixArtifactSha256:'0'.repeat(64)}}));
  reject('PREVIEW_API_PROVENANCE_MISMATCH','PREVIEW_DEPLOYMENT_PROVENANCE_INVALID',()=>check(details,{...record,meta:{...metadata,xandeflixDeploymentNonce:'other'}}));
  reject('PREVIEW_API_PRODUCTION_TARGET','PREVIEW_DEPLOYMENT_TARGET_INVALID',()=>check({...details,target:'production'}));
  reject('PREVIEW_API_CUSTOM_ENVIRONMENT','PREVIEW_DEPLOYMENT_ENVIRONMENT_INVALID',()=>check({...details,customEnvironment:{slug:'staging'}}));
  reject('PREVIEW_API_WRONG_PREVIEW_CLI_VERSION','PREVIEW_DEPLOYMENT_PROVENANCE_INVALID',()=>check(details,{...record,meta:{...metadata,xandeflixPreviewCliVersion:'64.7.0'}}));
  reject('PREVIEW_API_PRODUCTION_ALIAS','PREVIEW_PRODUCTION_DOMAIN_FORBIDDEN',()=>check(details,record,{aliases:[{alias:'xandeflix.vercel.app'}]}));
  reject('PREVIEW_API_PRODUCTION_CHANGED','PREVIEW_PRODUCTION_CHANGED',()=>check(details,record,aliasResponse,{...production,deploymentId:id}));
  reject('PREVIEW_API_INCOMPLETE_ALIASES','PREVIEW_DEPLOYMENT_ALIASES_INCOMPLETE',()=>check(details,record,{}));
  reject('PREVIEW_API_INCOMPLETE_LIST','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',()=>assertPreviewDeploymentIdentity(previewUrl,details,{},aliasResponse,metadata,production,production));
  pass('PREVIEW_LIST_REAL_TWO_PAGE_SHAPE_ACCEPTED',()=>{
    assert.equal(exactDeploymentListingCursor(realFirstPage,id),realCursor);
    const result=assertPreviewDeploymentIdentity(previewUrl,details,
      {...realFirstPage,terminalPage:realTerminalPage},aliasResponse,metadata,production,production);
    assert.equal(result.deploymentId,id);});
  pass('PREVIEW_LIST_SINGLE_COMPLETE_PAGE_ACCEPTED',()=>
    assert.equal(exactDeploymentListingCursor(listing(record),id),null));
  reject('PREVIEW_LIST_CURSOR_WITHOUT_TERMINAL_PAGE','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>assertPreviewDeploymentIdentity(previewUrl,details,realFirstPage,aliasResponse,metadata,production,production));
  reject('PREVIEW_LIST_TERMINAL_PAGE_WITHOUT_CURSOR','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>assertPreviewDeploymentIdentity(previewUrl,details,
      {...listing(record),terminalPage:realTerminalPage},aliasResponse,metadata,production,production));
  reject('PREVIEW_LIST_ADDITIONAL_RECORD','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>exactDeploymentListingCursor({deployments:[record,record],
      pagination:{count:2,next:null,prev:null}},id));
  reject('PREVIEW_LIST_EMPTY_FIRST_PAGE','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>exactDeploymentListingCursor(realTerminalPage,id));
  reject('PREVIEW_LIST_DIVERGENT_ID','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>exactDeploymentListingCursor(listing({...record,uid:previousId}),id));
  reject('PREVIEW_LIST_COUNT_INCONSISTENT','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>exactDeploymentListingCursor({deployments:[record],
      pagination:{count:2,next:null,prev:null}},id));
  reject('PREVIEW_LIST_MALFORMED_PAGINATION','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>exactDeploymentListingCursor({deployments:[record],pagination:{next:null}},id));
  reject('PREVIEW_LIST_EXTRA_PAGINATION_KEY','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>exactDeploymentListingCursor({deployments:[record],
      pagination:{count:1,next:null,prev:null,total:1}},id));
  for (const badCursor of ['1798124774034',1.5,-1,0]) {
    reject('PREVIEW_LIST_INVALID_CURSOR_'+String(badCursor),'PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
      ()=>exactDeploymentListingCursor({deployments:[record],
        pagination:{count:1,next:badCursor,prev:badCursor}},id));
  }
  reject('PREVIEW_LIST_PREV_CURSOR_MISMATCH','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>exactDeploymentListingCursor({deployments:[record],
      pagination:{count:1,next:realCursor,prev:realCursor-1}},id));
  reject('PREVIEW_LIST_TERMINAL_PAGE_WITH_RECORD','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>assertPreviewDeploymentIdentity(previewUrl,details,
      {...realFirstPage,terminalPage:listing(record)},aliasResponse,metadata,production,production));
  reject('PREVIEW_LIST_TERMINAL_PAGE_ENDLESS','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>assertPreviewDeploymentIdentity(previewUrl,details,
      {...realFirstPage,terminalPage:{deployments:[],
        pagination:{count:0,next:realCursor,prev:realCursor}}},
      aliasResponse,metadata,production,production));
  reject('PREVIEW_LIST_TERMINAL_PAGE_PREV_NOT_NULL','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>assertPreviewDeploymentIdentity(previewUrl,details,
      {...realFirstPage,terminalPage:{deployments:[],
        pagination:{count:0,next:null,prev:realCursor}}},
      aliasResponse,metadata,production,production));
  reject('PREVIEW_LIST_TERMINAL_COUNT_INCONSISTENT','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>assertPreviewDeploymentIdentity(previewUrl,details,
      {...realFirstPage,terminalPage:{deployments:[],
        pagination:{count:1,next:null,prev:null}}},
      aliasResponse,metadata,production,production));
  reject('PREVIEW_API_MISSING_TARGET','PREVIEW_DEPLOYMENT_TARGET_INVALID',()=>check({...details,target:undefined}));
  reject('PREVIEW_API_MISSING_ID','PREVIEW_DEPLOYMENT_ID_INVALID',()=>check({...details,id:undefined}));
  reject('PREVIEW_API_NOT_PREBUILT','PREVIEW_DEPLOYMENT_NOT_PREBUILT',()=>check(details,{...record,prebuilt:false}));
  reject('PREVIEW_PROVENANCE_REJECTS_UNVERIFIED','PREVIEW_PROVENANCE_INVALID',()=>previewMetadata(previewContextFromEnvironment(validEnv),{...verification,status:'UNATTESTED'},metadata.xandeflixDeploymentNonce));
  reject('PREVIEW_PROVENANCE_REJECTS_RUN_MISMATCH','PREVIEW_COMMIT_OR_RUN_MISMATCH',()=>previewMetadata(previewContextFromEnvironment(validEnv),{...verification,runId:'999'},metadata.xandeflixDeploymentNonce));
  reject('PREVIEW_WORKFLOW_REF_REJECTS_ALTERNATE','PREVIEW_WORKFLOW_IDENTITY_MISMATCH',()=>previewContextFromEnvironment({...validEnv,GITHUB_WORKFLOW_REF: 'other'}));
  reject('PREVIEW_WORKFLOW_HASH_REJECTS_MUTATION','PREVIEW_WORKFLOW_CHANGED',()=>validatePreviewDeployWorkflow(wfText+'\n# altered'));
  pass('PREVIEW_WORKFLOW_LF_CRLF_IDENTICAL',()=>assert.equal(validatePreviewDeployWorkflow(wfText.replaceAll('\r\n','\n').replaceAll('\n','\r\n')).result,'PASS'));
  reject('PREVIEW_ARGS_REJECTS_MISSING_EXPLICIT_ENVIRONMENT','PREVIEW_EXPLICIT_ENVIRONMENT_REQUIRED',()=>assertPreviewOnlyArgs(['deploy','--prebuilt','--json','--non-interactive']));
  pass('PREVIEW_STAGE_OUTSIDE_CHECKOUT',()=>assert(path.dirname(createPreviewStage(repoRoot,tmpDir))===tmpDir));
  reject('PREVIEW_STAGE_REJECTS_CHECKOUT','PREVIEW_STAGE_LOCATION_INVALID',()=>createPreviewStage(repoRoot,repoRoot));
  const project = {id: POLICY.projectId, name: POLICY.projectName, accountId: POLICY.teamId,
    link:{type:'github',repo:'xandeflix-prebuilt',org:'xandeflix2'}};
  const cliOutput = {status:'ok',deployment:{id,url:previewUrl,productionUrl:null,target:null,environment:'preview',readyState:'READY',deploymentApiUrl:'https://api.vercel.com/v13/deployments/'+id}};
  const cliDeployment = parsePreviewCliDeployment(JSON.stringify(cliOutput));
  pass('PREVIEW_CLI_PINNED_JSON_OUTPUT',()=>assert.deepEqual(cliDeployment,{deploymentId:id,previewUrl,environment:'preview',previewCliVersion:PREVIEW_CLI_VERSION}));
  reject('PREVIEW_CLI_REJECTS_URL_ONLY','PREVIEW_CLI_RESPONSE_INVALID',()=>parsePreviewCliDeployment(previewUrl));
  reject('PREVIEW_CLI_REJECTS_ERROR','PREVIEW_CLI_RESPONSE_INVALID',()=>parsePreviewCliDeployment(JSON.stringify({...cliOutput,status:'error'})));
  reject('PREVIEW_CLI_REJECTS_PRODUCTION','PREVIEW_DEPLOYMENT_TARGET_INVALID',()=>parsePreviewCliDeployment(JSON.stringify({...cliOutput,deployment:{...cliOutput.deployment,target:'production'}})));
  reject('PREVIEW_CLI_REJECTS_PRODUCTION_ENVIRONMENT','PREVIEW_DEPLOYMENT_ENVIRONMENT_INVALID',()=>parsePreviewCliDeployment(JSON.stringify({...cliOutput,deployment:{...cliOutput.deployment,environment:'production'}})));
  reject('PREVIEW_CLI_REJECTS_CUSTOM_ENVIRONMENT','PREVIEW_DEPLOYMENT_ENVIRONMENT_INVALID',()=>parsePreviewCliDeployment(JSON.stringify({...cliOutput,deployment:{...cliOutput.deployment,environment:'staging'}})));
  reject('PREVIEW_CLI_REJECTS_PRODUCTION_URL','PREVIEW_PRODUCTION_URL_FORBIDDEN',()=>parsePreviewCliDeployment(JSON.stringify({...cliOutput,deployment:{...cliOutput.deployment,productionUrl:'https://xandeflix.vercel.app'}})));
  reject('PREVIEW_CLI_REJECTS_FOREIGN_API_URL','PREVIEW_CLI_RESPONSE_INVALID',()=>parsePreviewCliDeployment(JSON.stringify({...cliOutput,deployment:{...cliOutput.deployment,deploymentApiUrl:'https://example.invalid/v13/deployments/'+id}})));
  const officialAlias = '/v4/aliases/xandeflix.vercel.app?projectId=' + POLICY.projectId;
  const mockGet = ({projectResponse = project, aliasProjectId = POLICY.projectId,
    domainProjectId = POLICY.projectId, productionTarget = 'production',
    listingPages = null, listingCalls = null} = {}) => async endpoint => {
    if (endpoint === '/v9/projects/' + POLICY.projectId + '/domains?production=true&limit=100')
      return {domains:[{name:'xandeflix.vercel.app',projectId:domainProjectId}],pagination:{next:null}};
    if (endpoint === '/v9/projects/' + POLICY.projectId) return projectResponse;
    if (endpoint === officialAlias) return {alias:'xandeflix.vercel.app',projectId:aliasProjectId,deploymentId:previousId};
    if (endpoint === '/v13/deployments/' + previousId) return {id:previousId,target:productionTarget,readyState:'READY'};
    if (endpoint.startsWith('/v7/deployments?')) {
      if (listingCalls) listingCalls.push(endpoint);
      if (!listingPages) return listing(record);
      return endpoint.includes('&until=') ? listingPages[1] : listingPages[0];
    }
    if (endpoint === '/v13/deployments/' + id + '?withGitRepoInfo=true') return details;
    if (endpoint.endsWith('/aliases')) return aliasResponse;
    throw Error('unexpected fixture endpoint');
  };
  const asyncReject = async (name, code, fn) => {
    await assert.rejects(fn, e => e instanceof PreviewDeployError && e.code === code);
    pass(name, () => {});
  };
  assert.deepEqual(await readProductionSnapshot(mockGet()), production);
  assert.equal((await verifyPreviewDeployment(mockGet(),cliDeployment,metadata,production)).deploymentId,id);
  pass('PREVIEW_API_SEQUENCE_VERIFIES_PRODUCTION_AND_DEPLOYMENT',()=>{});
  const twoPageCalls=[];
  const twoPageResult=await verifyPreviewDeployment(
    mockGet({listingPages:[realFirstPage,realTerminalPage],listingCalls:twoPageCalls}),
    cliDeployment,metadata,production);
  pass('PREVIEW_LIST_TWO_QUERIES_EXACT_UNTIL_CURSOR',()=>{
    assert.equal(twoPageResult.deploymentId,id);
    assert.deepEqual(twoPageCalls,[
      '/v7/deployments?projectId='+POLICY.projectId+'&ids='+id+'&limit=1',
      '/v7/deployments?projectId='+POLICY.projectId+'&ids='+id+'&limit=1&until='+realCursor,
    ]);});
  const singlePageCalls=[];
  await readExactDeploymentListing(
    mockGet({listingCalls:singlePageCalls}),id);
  pass('PREVIEW_LIST_SINGLE_PAGE_ONE_QUERY',()=>
    assert.equal(singlePageCalls.length,1));
  await asyncReject('PREVIEW_LIST_SECOND_QUERY_ENDLESS_REJECTED','PREVIEW_DEPLOYMENT_LIST_INCOMPLETE',
    ()=>readExactDeploymentListing(mockGet({listingPages:[realFirstPage,
      {deployments:[],pagination:{count:0,next:realCursor,prev:realCursor}}]}),id));
  const snapshotCalls=[];
  await readProductionSnapshot(endpoint=>{
    snapshotCalls.push(endpoint);
    return mockGet()(endpoint);
  });
  pass('PREVIEW_PROJECT_SCOPED_SNAPSHOT_READS_ONLY_PROJECT_RESOURCES',()=>assert.deepEqual(snapshotCalls,[
    '/v9/projects/' + POLICY.projectId,
    '/v9/projects/' + POLICY.projectId + '/domains?production=true&limit=100',
    officialAlias,
    '/v13/deployments/' + previousId,
  ]));
  await asyncReject('PREVIEW_API_WRONG_TEAM','PREVIEW_TEAM_MISMATCH',()=>readProductionSnapshot(mockGet({projectResponse:{...project,accountId:'team_wrong'}})));
  await asyncReject('PREVIEW_API_WRONG_ACCOUNT','PREVIEW_ACCOUNT_MISMATCH',()=>readProductionSnapshot(mockGet({projectResponse:{...project,link:{...project.link,org:'other'}}})));
  await asyncReject('PREVIEW_API_WRONG_PROJECT_PRECHECK','PREVIEW_PROJECT_IDENTITY_MISMATCH',()=>readProductionSnapshot(mockGet({projectResponse:{...project,id:'prj_other'}})));
  await asyncReject('PREVIEW_API_MISSING_PROJECT_OWNER','PREVIEW_TEAM_MISMATCH',()=>readProductionSnapshot(mockGet({projectResponse:{...project,accountId:undefined}})));
  await asyncReject('PREVIEW_API_PRODUCTION_ALIAS_WRONG_PROJECT','PREVIEW_PRODUCTION_ALIAS_INVALID',()=>readProductionSnapshot(mockGet({aliasProjectId:'prj_other'})));
  await asyncReject('PREVIEW_API_PRODUCTION_DOMAIN_WRONG_PROJECT','PREVIEW_PRODUCTION_DOMAINS_INCOMPLETE',()=>readProductionSnapshot(mockGet({domainProjectId:'prj_other'})));
  await asyncReject('PREVIEW_API_ACTIVE_PRODUCTION_WRONG_TARGET','PREVIEW_PRODUCTION_BASELINE_INVALID',()=>readProductionSnapshot(mockGet({productionTarget:null})));
  for (const [status,code] of [[401,'PREVIEW_API_AUTHENTICATION_FAILED'],[403,'PREVIEW_API_AUTHORIZATION_FAILED'],[500,'PREVIEW_API_READ_FAILED']]) {
    await asyncReject('PREVIEW_API_HTTP_'+status,code,()=>getVercelJson('/v9/projects/synthetic','synthetic',async()=>new Response('{}',{status})));
  }
  await asyncReject('PREVIEW_API_BAD_JSON','PREVIEW_API_RESPONSE_INVALID',()=>getVercelJson('/v9/projects/synthetic','synthetic',async()=>new Response('invalid',{status:200})));
  await asyncReject('PREVIEW_API_NETWORK_ERROR','PREVIEW_API_READ_FAILED',()=>getVercelJson('/v9/projects/synthetic','synthetic',async()=>{throw Error('network')}));
  const result = await getVercelJson('/v9/projects/synthetic','synthetic',async (url, options)=>{
    assert.equal(url.origin,'https://api.vercel.com');assert.equal(url.searchParams.get('teamId'),POLICY.teamId);
    assert.equal(options.method,'GET');assert.equal(options.redirect,'error');
    assert.equal(options.headers.Authorization,'Bearer synthetic');
    return new Response('{}',{status:200});
  });
  assert.deepEqual(result,{});
  pass('PREVIEW_API_AUTHENTICATED_GET_WITHOUT_REDIRECT',()=>{});
  console.log(JSON.stringify({result: 'PASS', controls, targetEnvironment: 'preview', productionAuthorized: false}));
  console.log('VERCEL_PREVIEW_DEPLOY_CONTRACT=PASS');
} finally {
  fs.rmSync(tmpDir, {recursive: true, force: true});
}
