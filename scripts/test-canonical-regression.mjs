import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {collectSnapshot,verifyCanonical,verifySiteBuildWorkflow,blobHash,CanonError,REFERENCE,PHASED,PHYSICAL,AUTHORIZATION,LEGACY_AUTHORIZATION,HARDENING_GATE,HARDENING_AUTHORIZATION,AUTHORIZATION_DIRECTORY,SUITES,SITE_BUILD_GATE,SITE_BUILD_AUTHORIZATION,SITE_BUILD_WORKFLOW,SITE_BUILD_TEST,A2_ARTIFACT_GATE,A2_ARTIFACT_AUTHORIZATION,A2_ARTIFACT_SCRIPT,A2_ARTIFACT_TEST,PREBUILT_AUTHORIZATION} from './verify-canonical-contract.mjs';

import {PREBUILT_GATE,PREBUILT_WORKFLOW,PREBUILT_SCRIPT,PREBUILT_TEST} from './vercel-prebuilt-contract.mjs';

const root=fileURLToPath(new URL('..',import.meta.url)),dir=path.join(root,'tmp/canon-01');
fs.mkdirSync(dir,{recursive:true});const original=collectSnapshot(root);
const current=file=>original.read(file).toString('utf8');
const overlay=(entries={},extra={})=>({...original,...extra,files:[...original.files,...Object.keys(entries).filter(f=>!original.files.includes(f))],read:f=>Object.hasOwn(entries,f)?entries[f]===null?null:Buffer.from(entries[f]):original.read(f)});
const cases=[];const pass=name=>{cases.push(name);console.log('PASS '+name)};
function rejects(name,code,snapshot){assert.throws(()=>verifyCanonical(snapshot),error=>error instanceof CanonError&&error.code===code,name);pass(name)}
const editPackage=mutate=>{const pkg=JSON.parse(current('package.json'));mutate(pkg);return JSON.stringify(pkg)};
function policyChange(mutate){return current(PHASED).replace(/(<!-- CANON-01:POLICY -->\s*```json\s*)([\s\S]*?)(```)/,(_,a,b,c)=>{const p=JSON.parse(b);mutate(p);return a+JSON.stringify(p)+c})}
const registrationBlock=(gate,file,content)=>'\n<!-- CANON-01:AUTHORIZATION -->\n```json\n'+JSON.stringify({schema:1,gate,path:file,hash:blobHash(file,content)})+'\n```\n';
function additionalAuthorization(record,entries={},gate='ANDROID-38'){
 const file=AUTHORIZATION_DIRECTORY+gate+'.json',content=JSON.stringify(record);
 return{[PHASED]:current(PHASED)+registrationBlock(gate,file,content),[file]:content,[record.evidence]:'Synthetic test only. Gate '+record.gate+'.',...entries};
}
assert.equal(verifyCanonical(original).result,'PASS');pass('REAL_GIT_ANCHORED_TREE_AND_CONTRACTS');
assert.equal(verifyCanonical(overlay({'scripts/patch-read-model.mjs':current('scripts/patch-read-model.mjs').replaceAll('\r\n','\n').replaceAll('\n','\r\n')})).result,'PASS');pass('LF_CRLF_ONLY_NORMALIZATION_IS_SYMMETRIC');
rejects('MISSING_CONTRACT_BLOCKS','CANON_REQUIRED_FILE_MISSING',overlay({[PHASED]:null}));
rejects('MISSING_DEPENDENCY_BLOCKS','CANON_DEPENDENCY_MISSING',overlay({'node_modules/typescript/package.json':null}));
rejects('OLD_NODE_BLOCKS','CANON_NODE_24_REQUIRED',overlay({}, {nodeMajor:22}));
rejects('OLD_HISTORY_CANNOT_BE_REWRITTEN','CANON_HISTORY_REWRITTEN',overlay({'AGENTS.md':current('AGENTS.md').replace('NO_AUTOMATIC_COMMIT=SIM','NO_AUTOMATIC_COMMIT=NAO')}));
rejects('REMOVED_NEW_NORMATIVE_REFERENCE_BLOCKS','CANON_NORMATIVE_REFERENCE_MISSING',overlay({'AGENTS.md':current('AGENTS.md').replace('`npm run canon:check`','removed-command')}));
rejects('TIZEN_CANNOT_BECOME_AUTHORIZED','CANON_DECISION_CHANGED',overlay({[PHASED]:policyChange(p=>p.decisions.TIZEN_DEVELOPMENT_AUTHORIZED='SIM')}));
rejects('WEBOS_CANNOT_BECOME_AUTHORIZED','CANON_DECISION_CHANGED',overlay({[PHASED]:policyChange(p=>p.decisions.WEBOS_DEVELOPMENT_AUTHORIZED='SIM')}));
rejects('PILOT_CANNOT_BECOME_EXECUTED','CANON_DECISION_CHANGED',overlay({[PHASED]:policyChange(p=>p.decisions.PILOT_EXECUTED='SIM')}));
rejects('PHASE_ORDER_CANNOT_BE_SKIPPED','CANON_PHASE_ORDER_CHANGED',overlay({[PHASED]:policyChange(p=>p.phaseOrder.reverse())}));
rejects('EVIDENCE_CANNOT_BECOME_A_VERSION_CEILING','CANON_HISTORICAL_BASELINE_CHANGED',overlay({[PHASED]:policyChange(p=>p.historicalAndroid.permanentVersionCeiling=true)}));
rejects('PHYSICAL_COUNTS_CANNOT_BE_INVENTED','CANON_PHYSICAL_RECORD_INCOMPLETE',overlay({[PHYSICAL]:current(PHYSICAL).replace('TOTAL_FUNCTIONAL=20/20','TOTAL_FUNCTIONAL=19/20')}));
rejects('MISSING_C11_RUNNER_BLOCKS','CANON_REQUIRED_FILE_MISSING',overlay({'scripts/test-c11-new-device-activation-lock.mjs':null}));
rejects('ALWAYS_GREEN_SUITE_REPLACEMENT_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',overlay({'scripts/test-c11-new-device-activation.mjs':'console.log("RESULT=26_TESTS_PASSED");'}));
rejects('REMOVED_C11_NEGATIVES_BLOCK','CANON_PROTECTED_CONTENT_CHANGED',overlay({'scripts/test-c11-new-device-activation-lock.mjs':current('scripts/test-c11-new-device-activation-lock.mjs').replace('assert.throws(run); negatives++;','negatives++;')}));
rejects('PREBUILD_BYPASS_BLOCKS','CANON_C11_HOOK_WEAKENED',overlay({'package.json':editPackage(p=>p.scripts.prebuild='echo PASS')}));
rejects('PLATFORM_DEPENDENCY_ADD_BLOCKS','CANON_PACKAGE_OR_DEPENDENCIES_CHANGED',overlay({'package.json':editPackage(p=>p.dependencies['fictional-tizen-sdk']='1.0.0')}));
for(const[file,name]of [['src/device/device-identity.service.ts','IDENTITY'],['src/bootstrap/active-snapshot.ts','CATALOG'],['src/search/search-engine.ts','SEARCH'],['src/playback/playback.service.ts','PLAYBACK'],['src/security/artifact-verifier.ts','SIGNATURE'],['android/app/src/main/res/xml/backup_rules.xml','BACKUP']]){
 rejects(name+'_SILENT_MUTATION_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',overlay({[file]:current(file)+'\n/* unapproved change */\n'}));
}
rejects('MISSING_IDENTITY_FILE_BLOCKS','CANON_PROTECTED_FILE_MISSING',overlay({'src/device/device-identity.service.ts':null}));
rejects('NEW_SERVER_MIGRATION_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',overlay({'supabase/migrations/20990101000000_unapproved.sql':'select 1;'}));
rejects('DELTA_SCHEMA_SILENT_CHANGE_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',overlay({'schemas/prebuilt-catalog-delta.schema.json':current('schemas/prebuilt-catalog-delta.schema.json').replace('"additionalProperties": false','"additionalProperties": true')}));
const gradle='android/app/build.gradle',next=current(gradle).replace(/\bversionCode\s+\d+\b/,'versionCode 38').replace(/\bversionName\s+"[^"]+"/,'versionName "1.0.38"');
rejects('VERSION_38_WITHOUT_NEW_GATE_BLOCKS','CANON_VERSION_GATE_REQUIRED',overlay({[gradle]:next}));
rejects('SILENT_PACKAGE_ID_SWAP_BLOCKS','CANON_ANDROID_PACKAGE_CHANGED',overlay({[gradle]:current(gradle).replaceAll('com.xandeflix.prebuilt','com.example.unapproved')}));
// Receipts remain separate: overlays are synthetic inputs to the real verifier.
const primary=JSON.parse(current(AUTHORIZATION)),legacy=JSON.parse(current(LEGACY_AUTHORIZATION));
assert.deepEqual(verifyCanonical(original).authorizedAmendments.slice(0,2),['CANON-01-G10FIX','CANON-01-LEGACYTESTS']);pass('INDEPENDENT_RECEIPTS_BOTH_RECOGNIZED');
const editReceipt=(file,mutate)=>{const value=JSON.parse(current(file));mutate(value);return overlay({[file]:JSON.stringify(value)})};
rejects('MISSING_G10_RECEIPT_BLOCKS','CANON_REQUIRED_FILE_MISSING',overlay({[AUTHORIZATION]:null}));
rejects('MISSING_LEGACY_RECEIPT_BLOCKS','CANON_REQUIRED_FILE_MISSING',overlay({[LEGACY_AUTHORIZATION]:null}));
rejects('CORRUPT_LEGACY_RECEIPT_BLOCKS','CANON_CHANGE_AUTHORIZATION_INVALID',overlay({[LEGACY_AUTHORIZATION]:'{'}));
rejects('ALTERED_G10_APPROVAL_BLOCKS','CANON_CHANGE_NOT_AUTHORIZED',editReceipt(AUTHORIZATION,a=>a.status='DRAFT'));
rejects('ALTERED_LEGACY_APPROVAL_BLOCKS','CANON_CHANGE_NOT_AUTHORIZED',editReceipt(LEGACY_AUTHORIZATION,a=>a.status='DRAFT'));
rejects('LEGACY_WRONG_BASELINE_BLOCKS','CANON_CHANGE_NOT_AUTHORIZED',editReceipt(LEGACY_AUTHORIZATION,a=>a.referenceCommit='0'.repeat(40)));
rejects('LEGACY_WRONG_PARENT_BLOCKS','CANON_LEGACY_AUTHORIZATION_IDENTITY',editReceipt(LEGACY_AUTHORIZATION,a=>a.parentGate='G11'));
rejects('LEGACY_CANNOT_REPLACE_G10','CANON_LEGACY_AUTHORIZATION_IDENTITY',editReceipt(LEGACY_AUTHORIZATION,a=>{a.gate=primary.gate;a.evidence=primary.evidence}));
rejects('LEGACY_REVIEW_REQUIRED','CANON_TEST_WEAKENING_REVIEW_REQUIRED',editReceipt(LEGACY_AUTHORIZATION,a=>a.testChangesReviewed=false));
rejects('LEGACY_REVIEW_MUST_BE_BOOLEAN','CANON_TEST_WEAKENING_REVIEW_REQUIRED',editReceipt(LEGACY_AUTHORIZATION,a=>a.testChangesReviewed='true'));
rejects('LEGACY_BEFORE_HASH_MISMATCH_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',editReceipt(LEGACY_AUTHORIZATION,a=>a.changes[0].before='0'.repeat(40)));
rejects('LEGACY_AFTER_HASH_MISMATCH_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',editReceipt(LEGACY_AUTHORIZATION,a=>a.changes[0].after='0'.repeat(40)));
rejects('G10_BEFORE_HASH_MISMATCH_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',editReceipt(AUTHORIZATION,a=>a.changes[0].before='0'.repeat(40)));
rejects('G10_AFTER_HASH_MISMATCH_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',editReceipt(AUTHORIZATION,a=>a.changes[0].after='0'.repeat(40)));
rejects('DUPLICATED_GRANT_ACROSS_RECEIPTS_BLOCKS','CANON_CHANGE_SCOPE_INVALID',editReceipt(AUTHORIZATION,a=>a.changes.push(legacy.changes[0])));
rejects('DUPLICATED_LEGACY_GRANT_BLOCKS','CANON_CHANGE_SCOPE_INVALID',editReceipt(LEGACY_AUTHORIZATION,a=>a.changes[1]=a.changes[0]));
rejects('LEGACY_RUNTIME_GRANT_BLOCKS','CANON_LEGACY_AUTHORIZATION_SCOPE',editReceipt(LEGACY_AUTHORIZATION,a=>a.changes[0]={...primary.changes[0]}));
rejects('LEGACY_EXTRA_FUTURE_GRANT_BLOCKS','CANON_LEGACY_AUTHORIZATION_SCOPE',editReceipt(LEGACY_AUTHORIZATION,a=>a.changes.push({...primary.changes[0]})));
rejects('LEGACY_CANNOT_REAUTHORIZE_G10_GRANT','CANON_LEGACY_AUTHORIZATION_SCOPE',editReceipt(LEGACY_AUTHORIZATION,a=>a.changes=primary.changes));
rejects('RECEIPT_GENERIC_BYPASS_FIELD_BLOCKS','CANON_AUTHORIZATION_UNKNOWN_FIELD',editReceipt(LEGACY_AUTHORIZATION,a=>a.skipIntegrity=true));
rejects('GRANT_CANNOT_INJECT_REVIEW_PERMISSION','CANON_CHANGE_SCOPE_INVALID',editReceipt(AUTHORIZATION,a=>a.changes[0].testChangesReviewed=true));
rejects('LEGACY_PERMISSION_ESCALATION_BLOCKS','CANON_LEGACY_AUTHORIZATION_RESTRICTIONS',editReceipt(LEGACY_AUTHORIZATION,a=>a.gitPushAuthorized=true));
rejects('LEGACY_UNKNOWN_APPROVAL_ORIGIN_BLOCKS','CANON_LEGACY_AUTHORIZATION_RESTRICTIONS',editReceipt(LEGACY_AUTHORIZATION,a=>a.authorizationRequestSha256='0'.repeat(64)));
rejects('LEGACY_CANNOT_REMOVE_PARENTAL_SUITE','CANON_REGRESSION_PLAN_REQUIRED',editReceipt(LEGACY_AUTHORIZATION,a=>a.requiredTests=a.requiredTests.filter(f=>!f.includes('c126'))));
rejects('LEGACY_EVIDENCE_MISSING_BLOCKS','CANON_REQUIRED_FILE_MISSING',overlay({[legacy.evidence]:null}));
rejects('LEGACY_EVIDENCE_WITHOUT_NOMINAL_GATE_BLOCKS','CANON_REVIEW_EVIDENCE_REQUIRED',overlay({[legacy.evidence]:'Unrelated evidence.'}));
rejects('G10_RECEIPT_REWORDING_BLOCKS','CANON_RECEIPT_CONTENT_CHANGED',editReceipt(AUTHORIZATION,a=>a.reason+=' Unauthorized rewording.'));
rejects('LEGACY_RECEIPT_REWORDING_BLOCKS','CANON_RECEIPT_CONTENT_CHANGED',editReceipt(LEGACY_AUTHORIZATION,a=>a.reason+=' Unauthorized rewording.'));
// Future approvals add a new receipt/registration; historical bytes remain untouched.
const versionPredecessor=Array.from(current(PHASED).matchAll(/<!-- CANON-01:AUTHORIZATION -->\s*```json\s*([\s\S]*?)```/g),m=>JSON.parse(current(JSON.parse(m[1]).path))).reverse().find(record=>record.changes.some(item=>item.path===gradle));
const versionBefore=versionPredecessor?versionPredecessor.changes.find(item=>item.path===gradle).after:original.baseline.get(gradle).hash;
const approval={schema:1,gate:'ANDROID-38',status:'APPROVED_BY_CHAT_MASTER',referenceCommit:REFERENCE,reason:'Synthetic control for a future explicitly approved version evolution.',physicalImpact:'REQUIRED',requiredTests:[SUITES[0][0]],evidence:'docs/evidence/SYNTHETIC_APPROVAL.md',supersedes:versionPredecessor?{[gradle]:versionPredecessor.gate}:{},changes:[{path:gradle,before:versionBefore,after:blobHash(gradle,next)}]};
const approved=additionalAuthorization(approval,{[gradle]:next});
const future=verifyCanonical(overlay(approved));assert.deepEqual(future.currentVersion,{code:38,name:'1.0.38'});assert.equal(future.historicalVersion.code,37);pass('VERSION_38_ACCEPTED_WITH_SPECIFIC_GATE_HISTORY_STAYS_37');
rejects('THIS_GATE_CANNOT_AUTHORIZE_RUNTIME','CANON_CHANGE_NOT_AUTHORIZED',overlay(additionalAuthorization({...approval,gate:'CANON-01'},{[gradle]:next})));
rejects('UNAPPROVED_CHANGE_RECORD_BLOCKS','CANON_CHANGE_NOT_AUTHORIZED',overlay(additionalAuthorization({...approval,status:'DRAFT'},{[gradle]:next})));
rejects('EMPTY_IMPACT_TEST_PLAN_BLOCKS','CANON_REGRESSION_PLAN_REQUIRED',overlay(additionalAuthorization({...approval,requiredTests:[]},{[gradle]:next})));
rejects('EXTRA_UNREVIEWED_VERSION_BYTES_BLOCK','CANON_VERSION_GATE_REQUIRED',overlay({...approved,[gradle]:next.replace('versionCode 38','versionCode 39')}));
rejects('STALE_GRADLE_APPROVAL_BLOCKS','CANON_STALE_OR_UNUSED_AUTHORIZATION',overlay({...approved,[gradle]:original.baselineText.get(gradle)}));
const weakened='console.log("RESULT=26_TESTS_PASSED");',suite='scripts/test-c11-new-device-activation.mjs';
rejects('SUITE_CHANGE_NEEDS_SEPARATE_REVIEW','CANON_TEST_WEAKENING_REVIEW_REQUIRED',overlay(additionalAuthorization({...approval,supersedes:{...approval.supersedes,[suite]:'XANDEFLIX-DEVICE-ACTIVATION-RESILIENCE-01-REV05'},changes:[...approval.changes,{path:suite,before:blobHash(suite,current(suite)),after:blobHash(suite,weakened)}]},{[gradle]:next,[suite]:weakened})));
const workflow='.github/workflows/canonical-regression.yml';
rejects('SHALLOW_CI_CHECKOUT_BLOCKS','CANON_CI_HISTORY_AND_SCOPE_REQUIRED',overlay({[workflow]:current(workflow).replace('fetch-depth: 0','fetch-depth: 1')}));
rejects('CI_CONTINUE_ON_ERROR_BLOCKS','CANON_CI_UNSAFE_OR_WEAKENED',overlay({[workflow]:current(workflow)+'\n    continue-on-error: true\n'}));
rejects('CI_CONDITIONAL_SKIP_BLOCKS','CANON_CI_UNSAFE_OR_WEAKENED',overlay({[workflow]:current(workflow)+'\n    if: false\n'}));
rejects('COMMENTED_CI_TEST_IS_NOT_A_STEP','CANON_CI_STEP_MISSING',overlay({[workflow]:current(workflow).replace('- run: npm run canon:test','# - run: npm run canon:test')}));
rejects('MISSING_CI_TEST_STEP_BLOCKS','CANON_CI_STEP_MISSING',overlay({[workflow]:current(workflow).replace('run: npm run canon:test','run: echo skipped')}));
const entry=path.join(root,'scripts/verify-canonical-contract.mjs');
for(const[name,args,env,expected]of [['MISSING_GIT_FAILS_CLI',[],{...process.env,PATH:''},'CANON_GIT_OR_BASELINE_UNAVAILABLE'],['SKIP_FLAG_FAILS_CLI',['--skip'],process.env,'CANON_UNSUPPORTED_ARGUMENT']]){
 const run=spawnSync(process.execPath,[entry,...args],{cwd:root,env,encoding:'utf8',timeout:30000});assert.ifError(run.error);assert.notEqual(run.status,0);assert(run.stderr.includes(expected));pass(name);
}
// Hardening additions preserve the 72 preceding named controls and all suites.
for(const file of [AUTHORIZATION,LEGACY_AUTHORIZATION])assert.deepEqual(overlay(approved).read(file),original.read(file));
assert.deepEqual(future.authorizedAmendments,['CANON-01-G10FIX','CANON-01-LEGACYTESTS',HARDENING_GATE,SITE_BUILD_GATE,A2_ARTIFACT_GATE,PREBUILT_GATE,'CANON-01-A22A-CI-DIAG','CANON-01-A22A-WINDOWS-EOL','CANON-01-SOURCE-OUTPUT','CANON-01-CATALOG-READ-DIAG','CANON-01-XUI-OPAQUE-RECOVERY','CANON-01-CATALOG-PHYSICAL-FIXES','CANON-01-SERIES-POSTER-COMPOSITION','CANON-01-TMDB-CONTEXT-IDENTITY','CANON-01-TMDB-SUBTITLE-PREVIEW','CANON-01-CATALOG-RETENTION','CANON-01-DETAIL-BACKDROP-UI','CANON-01-DETAIL-BACKDROP-TYPES','CANON-01-TV-SIDEBAR-COMPOSITION','CANON-01-A22A-WINDOWS-METADATA-EOL','CANON-01-VERCEL-PREBUILT-RECOVERY-01','CANON-01-OPAQUE-HLS-MIME-RECOVERY','CANON-01-STREAMED-VOD-INVENTORY-RECOVERY','CANON-01-TABLET-SIDEBAR-TRANSPARENCY','CANON-01-HERO-PLATFORM-COMPOSITION','CANON-01-HERO-PLATFORM-ALIGNMENT','CANON-01-LIVE-SINGLE-TRANSPORT','CANON-01-NETWORK-DIAGNOSTICS','CANON-01-NETWORK-UI-POLISH','CANON-01-LIVE-NETWORK-ACTIONS','CANON-01-TV-CAST-SENDER-HIDDEN','CANON-01-TMDB-RELEASE-TAGS','CANON-01-VOD-DPAD-HIDDEN-CONTROLS','CANON-01-DPAD-EXPANDED-CARDS-AUTOPREVIEW-01','CANON-01-HOME-DPAD-CAROUSEL-PREVIEW-PAGINATION-02','CANON-01-DPAD-CARD-SCOPE-SEEALL-GRID-01','CANON-01-XANDEFLIX-UI-PERFORMANCE-RECOVERY-03','CANON-01-XANDEFLIX-APP-INTRO-BRANDING-07','CANON-01-XANDEFLIX-INTRO-VIDEO-ONLY-07-R1','CANON-01-MOBILE-CATALOG-HEADER-SPACING','CANON-01-PHONE-HEADER-REFINEMENT','CANON-01-SERIES-EPISODE-RETURN','CANON-01-TRAILER-CONTAINMENT-R4','CANON-01-TMDB-EPISODE-METADATA-ENRICHMENT','CANON-01-P250-V139-CANONICAL-RECOVERY','CANON-01-TMDB-EPISODE-RUNTIME-RECOVERY','CANON-01-EPISODE-ROW-ALIGNMENT','CANON-01-EPISODE-GENERAL-IDENTITY','CANON-01-DETAIL-HERO-REFINEMENT','CANON-01-ACTOR-PROFILE','CANON-01-IDENTITY-HERO-RECOVERY','CANON-01-TABLET-HERO-SPACING','CANON-01-MOBILE-HEADER-ALIGNMENT','CANON-01-MOBILE-DETAIL-HEADER-ALIGNMENT','CANON-01-CARD-TRAILER-AUDIO','CANON-01-NEXT-EPISODE-G2-R2','CANON-01-NEXT-EPISODE-G2-R4-REGRESSION-RECOVERY','CANON-01-NEXT-EPISODE-G3-MARKERS','CANON-01-NEXT-EPISODE-G3-REGRESSION-EXPECTATION','CANON-01-PERF-PARENTAL-HERO-REFINEMENT','CANON-01-SOURCE-SWITCH-ISOLATION','CANON-01-SOURCE-SWITCH-ISOLATION-CACHE-REVIEW','TABLET-CATALOG-HERO-BACK-01','SEARCH-RETURN-01','LIVE-AUTO-RECOVERY-01','LIVE-AUTO-RECOVERY-01-VALIDATION','HERO-TRENDS-TODAY-01','HERO-TRENDS-TODAY-01-CACHE','HERO-TRENDS-TODAY-01-R1','TABLET-PIP-LIVE-01','TABLET-PIP-LIVE-01-VALIDATION','TABLET-PIP-LIVE-01-CONTINUOUS','CANON-01-DIRECTORY-LIVE-FALLBACK-RECOVERY','TV-SEARCH-KEYBOARD-01','FIRETV-GPU-MEMORY-AND-HOME-STABILITY-01','XANDEFLIX-CI-AND-VERCEL-RECOVERY-01','CANON-01-VERCEL-A22B','CANON-01-VERCEL-PREVIEW-DEPLOY-01','XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01-REV02','XANDEFLIX-VERCEL-ADMIN-ENABLEMENT-01','XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01','XANDEFLIX-VERCEL-A22-ROUTE-FIX-01','XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01','XANDEFLIX-DEPENDENCY-SECURITY-01','XANDEFLIX-UI-BASELINE-HOMOLOGATION-01','XANDEFLIX-TEST-TEMP-HYGIENE-01','XANDEFLIX-FIRETV-RAIL-VIRTUALIZATION-01','XANDEFLIX-FIRETV-MEDIA-GPU-OPTIMIZATION-01','XANDEFLIX-FIRETV-VIRTUALIZED-RAIL-FOCUS-RESTORATION-01','XANDEFLIX-FIRETV-SERIES-RAIL-DPAD-FOCUS-RECOVERY-01','XANDEFLIX-FIRETV-DPAD-VERTICAL-ALIGNMENT-01','XANDEFLIX-CONSOLIDATED-UI-AND-PRODUCTION-ALIGNMENT-01','XANDEFLIX-NEXT-EPISODE-WEBVIEW-WAKE-01','XANDEFLIX-PLAYBACK-SESSION-RECONCILIATION-HARDENING-01','XANDEFLIX-UI-REFINEMENT-04-CONSOLIDATION-01','XANDEFLIX-PLAYER-EPISODE-METADATA-UNIFICATION-01','XANDEFLIX-SERIES-EPISODE-RESUME-THRESHOLD-01','XANDEFLIX-FINAL-UI-AND-PLAYBACK-PREMERGE-01','XANDEFLIX-LEGACY-DATA-MIGRATION-AND-SIGNATURE-CONTINUITY-01','XANDEFLIX-RELEASE-1-0-54-SIDELOAD-CONTINUITY-01','XANDEFLIX-1-0-54-PUBLIC-CHANNEL-UPGRADE-FINAL-01','XANDEFLIX-ANDROID-CLOUD-BUILD-01','XANDEFLIX-DEVICE-ACTIVATION-RESILIENCE-01','XANDEFLIX-DEVICE-ACTIVATION-RESILIENCE-01-REV05','XANDEFLIX-ADM-M3U-02','XANDEFLIX-ADM-M3U-02-REV01','XANDEFLIX-ADM-M3U-03','XANDEFLIX-ADM-UX-01','XANDEFLIX-ADM-UX-02','XANDEFLIX-DUAL-ACTIVATION-01','XANDEFLIX-DUAL-ACTIVATION-01-REV06','XANDEFLIX-DUAL-ACTIVATION-01-REV10','XANDEFLIX-LIVE-PLAYBACK-EPG-01','XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV05','XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV07','XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV08','XANDEFLIX-SERIES-DETAILS-01-REV01','XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV01','XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV02','XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV05','XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV06','XANDEFLIX-DUAL-ACTIVATION-01-REV11','XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV07','XANDEFLIX-MANAGER-CONSOLIDATION-01-REV02','XANDEFLIX-MANAGER-TABLE-VIRTUALIZATION-01-REV01','XANDEFLIX-SECURE-PLAYBACK-ERROR-01-REV01','XANDEFLIX-INTEGRATED-RELEASE-01-REV02','XANDEFLIX-INTEGRATED-RELEASE-01-REV03','XANDEFLIX-TMDB-RELEASE-RECOVERY-01-REV01','ANDROID-38']);pass('FUTURE_38_PRESERVES_BOTH_HISTORICAL_RECEIPTS');

rejects('G10_IDENTITY_SWAP_TO_ANDROID_38_BLOCKS','CANON_HISTORICAL_AUTHORIZATION_IDENTITY',overlay({...approved,[AUTHORIZATION]:JSON.stringify({...primary,gate:'ANDROID-38',evidence:approval.evidence})}));
rejects('LEGACY_IDENTITY_SWAP_TO_ANDROID_38_BLOCKS','CANON_LEGACY_AUTHORIZATION_IDENTITY',overlay({...approved,[LEGACY_AUTHORIZATION]:JSON.stringify({...legacy,gate:'ANDROID-38',evidence:approval.evidence})}));
rejects('G10_IDENTITY_SWAP_TO_LEGACY_BLOCKS','CANON_HISTORICAL_AUTHORIZATION_IDENTITY',editReceipt(AUTHORIZATION,a=>{a.gate=legacy.gate;a.evidence=legacy.evidence}));
rejects('OLD_ANDROID_38_RECEIPT_REPLACEMENT_BLOCKS','CANON_HISTORICAL_AUTHORIZATION_IDENTITY',overlay({...approved,[AUTHORIZATION]:JSON.stringify(approval)}));
rejects('FUTURE_APPROVAL_CANNOT_REMOVE_G10','CANON_REQUIRED_FILE_MISSING',overlay({...approved,[AUTHORIZATION]:null}));
rejects('FUTURE_APPROVAL_CANNOT_REMOVE_LEGACY','CANON_REQUIRED_FILE_MISSING',overlay({...approved,[LEGACY_AUTHORIZATION]:null}));
rejects('UNREGISTERED_FUTURE_RECEIPT_BLOCKS','CANON_UNREGISTERED_AUTHORIZATION',overlay({...approved,[PHASED]:current(PHASED)}));
const futurePath=AUTHORIZATION_DIRECTORY+'ANDROID-38.json';
rejects('REGISTERED_RECEIPT_MISSING_BLOCKS','CANON_REQUIRED_FILE_MISSING',overlay({...approved,[futurePath]:null}));
rejects('REGISTERED_RECEIPT_HASH_MISMATCH_BLOCKS','CANON_REGISTERED_RECEIPT_CHANGED',overlay({...approved,[futurePath]:JSON.stringify({...approval,reason:approval.reason+' Changed.'})}));
rejects('DUPLICATED_FUTURE_REGISTRATION_BLOCKS','CANON_AUTHORIZATION_REGISTRY_DUPLICATE',overlay({...approved,[PHASED]:approved[PHASED]+registrationBlock('ANDROID-38',futurePath,approved[futurePath])}));
rejects('HISTORICAL_GATE_CANNOT_REGISTER_AGAIN','CANON_AUTHORIZATION_REGISTRY_DUPLICATE',overlay({[PHASED]:current(PHASED)+registrationBlock(primary.gate,AUTHORIZATION,current(AUTHORIZATION))}));
rejects('HISTORICAL_PATH_CANNOT_BE_REGISTRY_TARGET','CANON_AUTHORIZATION_REGISTRY_PATH',overlay({[PHASED]:current(PHASED)+registrationBlock('ANDROID-38',AUTHORIZATION,current(AUTHORIZATION))}));
rejects('MISSING_HARDENING_RECEIPT_BLOCKS','CANON_REQUIRED_FILE_MISSING',overlay({[HARDENING_AUTHORIZATION]:null}));
rejects('HARDENING_RECEIPT_CHANGE_WITHOUT_REGISTRATION_BLOCKS','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[HARDENING_AUTHORIZATION]:current(HARDENING_AUTHORIZATION)+'\n'}));
rejects('MISSING_HARDENING_REGISTRATION_BLOCKS','CANON_HARDENING_REGISTRATION_REQUIRED',overlay({[PHASED]:current(PHASED).replace(/<!-- CANON-01:AUTHORIZATION -->\s*```json\s*[\s\S]*?```\s*/,'')}));
for(const file of ['scripts/verify-canonical-contract.mjs','scripts/test-canonical-regression.mjs']){
 rejects('GOVERNANCE_SILENT_CHANGE_BLOCKS_'+path.basename(file),'CANON_PROTECTED_CONTENT_CHANGED',overlay({[file]:current(file)+'\n// unapproved governance change\n'}));
}
const governance='scripts/verify-canonical-contract.mjs',governanceNext=current(governance)+'\n// synthetic reviewed governance evolution\n';
const governanceApproval={...approval,gate:'GOVERNANCE-02',testChangesReviewed:true,supersedes:{[governance]:'XANDEFLIX-DEPENDENCY-SECURITY-01'},evidence:'docs/evidence/SYNTHETIC_GOVERNANCE_02.md',changes:[{path:governance,before:blobHash(governance,current(governance)),after:blobHash(governance,governanceNext)}]};
assert.equal(verifyCanonical(overlay(additionalAuthorization(governanceApproval,{[governance]:governanceNext},'GOVERNANCE-02'))).result,'PASS');pass('GOVERNANCE_EVOLUTION_REQUIRES_NEW_LINKED_REVIEWED_RECEIPT');
rejects('GOVERNANCE_CHAIN_CANNOT_INHERIT_TEST_REVIEW','CANON_TEST_WEAKENING_REVIEW_REQUIRED',overlay(additionalAuthorization({...governanceApproval,testChangesReviewed:false},{[governance]:governanceNext},'GOVERNANCE-02')));
rejects('GOVERNANCE_CHAIN_PREDECESSOR_REQUIRED','CANON_AUTHORIZATION_CHAIN_INVALID',overlay(additionalAuthorization({...governanceApproval,supersedes:{}},{[governance]:governanceNext},'GOVERNANCE-02')));
rejects('GOVERNANCE_CHAIN_BEFORE_HASH_MUST_MATCH','CANON_AUTHORIZATION_CHAIN_INVALID',overlay(additionalAuthorization({...governanceApproval,changes:[{...governanceApproval.changes[0],before:'0'.repeat(40)}]},{[governance]:governanceNext},'GOVERNANCE-02')));
rejects('FUTURE_CANNOT_BORROW_HISTORICAL_GRANTS','CANON_AUTHORIZATION_CHAIN_INVALID',overlay(additionalAuthorization({...approval,changes:[...primary.changes,...approval.changes]},{[gradle]:next})));
// A1 keeps every previous control and adds validation-only workflow protection.
assert.equal(cases.length,95,'PREVIOUS_95_CONTROLS_MUST_RUN');
for(const file of [SITE_BUILD_WORKFLOW,SITE_BUILD_TEST]){
 rejects('SITE_BUILD_REQUIRED_'+path.basename(file),'CANON_REQUIRED_FILE_MISSING',overlay({[file]:null}));
 rejects('SITE_BUILD_SILENT_CHANGE_'+path.basename(file),'CANON_PROTECTED_CONTENT_CHANGED',overlay({[file]:current(file)+'\n// unapproved change\n'}));
}
rejects('SITE_BUILD_RECEIPT_MISSING_BLOCKS','CANON_REQUIRED_FILE_MISSING',overlay({[SITE_BUILD_AUTHORIZATION]:null}));
rejects('SITE_BUILD_RECEIPT_UNREGISTERED_CHANGE_BLOCKS','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[SITE_BUILD_AUTHORIZATION]:current(SITE_BUILD_AUTHORIZATION)+'\n'}));
for(const[name,from,to]of [
 ['CHECK_REQUIRED','      - run: npm run canon:check\n',''],
 ['REGRESSION_REQUIRED','      - run: npm run canon:test\n',''],
 ['FULL_HISTORY_REQUIRED','fetch-depth: 0','fetch-depth: 1'],
 ['NO_SECRETS','contents: read','contents: read\n    env: ${{ secrets.FIXTURE_SECRET }}'],
 ['NO_DEPLOY','npm run site:build','vercel deploy --prebuilt'],
 ['SITE_BUILD_REQUIRED','      - run: npm run site:build\n',''],
]){
 const changed=current(SITE_BUILD_WORKFLOW).replaceAll('\r\n','\n').replace(from,to);
 assert.notEqual(changed,current(SITE_BUILD_WORKFLOW).replaceAll('\r\n','\n'));
 assert.throws(()=>verifySiteBuildWorkflow(changed),error=>error instanceof CanonError&&error.code==='CANON_SITE_BUILD_WORKFLOW_INVALID');pass('SITE_BUILD_'+name);
}
// Even a matching synthetic grant cannot turn the validation workflow into deploy.
const deploymentWorkflow=current(SITE_BUILD_WORKFLOW).replace('npm run site:build','vercel deploy --prebuilt');
const deploymentApproval={...approval,gate:'SITE-WORKFLOW-NEGATIVE',testChangesReviewed:true,supersedes:{[SITE_BUILD_WORKFLOW]:SITE_BUILD_GATE},changes:[{path:SITE_BUILD_WORKFLOW,before:blobHash(SITE_BUILD_WORKFLOW,current(SITE_BUILD_WORKFLOW)),after:blobHash(SITE_BUILD_WORKFLOW,deploymentWorkflow)}]};
rejects('SITE_BUILD_HASH_GRANT_CANNOT_AUTHORIZE_DEPLOY','CANON_SITE_BUILD_WORKFLOW_INVALID',overlay(additionalAuthorization(deploymentApproval,{[SITE_BUILD_WORKFLOW]:deploymentWorkflow},deploymentApproval.gate)));
// A2.1 preserves all previous A1 controls prior to new named regressions.
assert.equal(cases.length,108,'PREVIOUS_108_CONTROLS_MUST_RUN');
for(const file of [A2_ARTIFACT_SCRIPT,A2_ARTIFACT_TEST]){
 rejects('A2_REQUIRED_'+path.basename(file),'CANON_REQUIRED_FILE_MISSING',overlay({[file]:null}));
 rejects('A2_SILENT_MUTATION_'+path.basename(file),'CANON_PROTECTED_CONTENT_CHANGED',overlay({[file]:current(file)+'\n// unauthorized\n'}));
}
rejects('A2_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[A2_ARTIFACT_AUTHORIZATION]:null}));
rejects('A2_RECEIPT_MUTATION','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[A2_ARTIFACT_AUTHORIZATION]:current(A2_ARTIFACT_AUTHORIZATION)+'\n'}));
rejects('A2_REGISTRATION_REQUIRED','CANON_A2_AUTHORIZATION_REQUIRED',overlay({[PHASED]:current(PHASED).replace(/<!-- CANON-01:AUTHORIZATION -->\s*```json\s*\{\s*"schema": 1,\s*"gate": "CANON-01-VERCEL-A2-ARTIFACT"[\s\S]*?```\s*/,'')}));
// A2.2A preserves all 115 preceding controls and the 13 previous suites.
assert.equal(cases.length,115,'PREVIOUS_115_CONTROLS_MUST_RUN');
for(const file of [PREBUILT_WORKFLOW,PREBUILT_SCRIPT,PREBUILT_TEST]){
 rejects('A22_REQUIRED_'+path.basename(file),'CANON_REQUIRED_FILE_MISSING',overlay({[file]:null}));
 rejects('A22_SILENT_MUTATION_'+path.basename(file),'CANON_PROTECTED_CONTENT_CHANGED',overlay({[file]:current(file)+'\n// unauthorized\n'}));
}
rejects('A22_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[PREBUILT_AUTHORIZATION]:null}));
rejects('A22_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[PREBUILT_AUTHORIZATION]:current(PREBUILT_AUTHORIZATION)+'\n'}));
rejects('A22_REGISTRATION_REQUIRED','CANON_A22_AUTHORIZATION_REQUIRED',overlay({[PHASED]:current(PHASED).replace(/<!-- CANON-01:AUTHORIZATION -->\s*```json\s*\{\s*"schema": 1,\s*"gate": "CANON-01-VERCEL-A22A"[\s\S]*?```\s*/,'')}));
const unsafePrebuilt=current(PREBUILT_WORKFLOW).replace('node scripts/vercel-prebuilt-contract.mjs build','vercel deploy --prebuilt');
const unsafeApproval={...approval,gate:'A22-NEGATIVE',testChangesReviewed:true,supersedes:{[PREBUILT_WORKFLOW]:'XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01-REV02'},changes:[{path:PREBUILT_WORKFLOW,before:blobHash(PREBUILT_WORKFLOW,current(PREBUILT_WORKFLOW)),after:blobHash(PREBUILT_WORKFLOW,unsafePrebuilt)}]};
rejects('A22_HASH_GRANT_CANNOT_AUTHORIZE_DEPLOY','CANON_A22_WORKFLOW_INVALID',overlay(additionalAuthorization(unsafeApproval,{[PREBUILT_WORKFLOW]:unsafePrebuilt},unsafeApproval.gate)));
// CANON-01 diagnostic grant is immutable; keep the preceding 125 controls.
assert.equal(cases.length,125,'PREVIOUS_125_CONTROLS_MUST_RUN');
const ciDiagnosticReceipt='docs/governance/authorizations/CANON-01-A22A-CI-DIAG.json';
rejects('CI_DIAG_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[ciDiagnosticReceipt]:null}));
rejects('CI_DIAG_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[ciDiagnosticReceipt]:current(ciDiagnosticReceipt)+'\n'}));
rejects('CI_DIAG_RUNNER_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'scripts/test-canonical-regression.mjs':current('scripts/test-canonical-regression.mjs')+'\n// unapproved logging change\n'}));
// L1 adds receipt-specific protection after every preceding named control.
assert.equal(cases.length,128,'PREVIOUS_128_CONTROLS_MUST_RUN');
const recoveryGate='CANON-01-VERCEL-PREBUILT-RECOVERY-01';
const recoveryReceipt=AUTHORIZATION_DIRECTORY+recoveryGate+'.json';
function recoveryReceiptChange(mutate){
 const record=JSON.parse(current(recoveryReceipt));mutate(record);const content=JSON.stringify(record);
 const contract=current(PHASED).replace(/(<!-- CANON-01:AUTHORIZATION -->\s*```json\s*)([\s\S]*?)(```)/g,(full,start,body,end)=>{
  const entry=JSON.parse(body);return entry.gate===recoveryGate?start+JSON.stringify({...entry,hash:blobHash(recoveryReceipt,content)})+'\n'+end:full;
 });
 return overlay({[PHASED]:contract,[recoveryReceipt]:content});
}
rejects('RECOVERY_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[recoveryReceipt]:null}));
rejects('RECOVERY_RECEIPT_UNREGISTERED_CHANGE_BLOCKS','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[recoveryReceipt]:current(recoveryReceipt)+'\n'}));
rejects('RECOVERY_RECEIPT_IDENTITY_SWAP_BLOCKS','CANON_ADDITIONAL_AUTHORIZATION_IDENTITY',recoveryReceiptChange(a=>a.gate='ANDROID-38'));
rejects('RECOVERY_PREDECESSOR_REQUIRED','CANON_AUTHORIZATION_CHAIN_INVALID',recoveryReceiptChange(a=>delete a.supersedes[PREBUILT_SCRIPT]));
rejects('RECOVERY_BEFORE_HASH_REQUIRED','CANON_AUTHORIZATION_CHAIN_INVALID',recoveryReceiptChange(a=>a.changes.find(c=>c.path===PREBUILT_SCRIPT).before='0'.repeat(40)));
const a22bGate='CANON-01-VERCEL-A22B',a22bReceipt=AUTHORIZATION_DIRECTORY+a22bGate+'.json';
function a22bReceiptChange(mutate){
 const record=JSON.parse(current(a22bReceipt));mutate(record);const content=JSON.stringify(record);
 const contract=current(PHASED).replace(/(<!-- CANON-01:AUTHORIZATION -->\s*```json\s*)([\s\S]*?)(```)/g,(full,start,body,end)=>{
  const entry=JSON.parse(body);return entry.gate===a22bGate?start+JSON.stringify({...entry,hash:blobHash(a22bReceipt,content)})+'\n'+end:full;
 });
 return overlay({[PHASED]:contract,[a22bReceipt]:content});
}
rejects('RECOVERY_TEST_REVIEW_CANNOT_BE_INHERITED','CANON_TEST_WEAKENING_REVIEW_REQUIRED',a22bReceiptChange(a=>a.testChangesReviewed=false));
rejects('RECOVERY_POLICY_SILENT_CHANGE_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',overlay({[PREBUILT_SCRIPT]:current(PREBUILT_SCRIPT).replace("ref:'refs/heads/main'","ref:'refs/heads/governance/canon-01-hardening'")}));
// Preserve every preceding L1 control and add protection for this isolated recovery.
assert.equal(cases.length,135,'PREVIOUS_135_CONTROLS_MUST_RUN');
const opaqueHlsReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-OPAQUE-HLS-MIME-RECOVERY.json';
rejects('OPAQUE_HLS_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[opaqueHlsReceipt]:null}));
rejects('OPAQUE_HLS_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[opaqueHlsReceipt]:current(opaqueHlsReceipt)+'\n'}));
for(const file of ['android/app/src/main/java/com/xandeflix/prebuilt/player/NativeStreamRequest.java','android/app/src/main/java/com/xandeflix/prebuilt/player/NativeAndroidPlayerPlugin.java','android/app/src/main/java/com/xandeflix/prebuilt/player/NativePlayerActivity.java']){
 rejects('OPAQUE_HLS_NATIVE_TAMPER_'+file.split('/').at(-1),'CANON_PROTECTED_CONTENT_CHANGED',overlay({[file]:current(file)+'\n// unapproved native mutation\n'}));
}
// Preserve every preceding control and protect the streaming exception.
assert.equal(cases.length,140,'PREVIOUS_140_CONTROLS_MUST_RUN');
const streamedVodReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-STREAMED-VOD-INVENTORY-RECOVERY.json';
rejects('STREAMED_VOD_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[streamedVodReceipt]:null}));
rejects('STREAMED_VOD_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[streamedVodReceipt]:current(streamedVodReceipt)+'\n'}));
for(const file of ["src/source/source-streamed-vod-inventory.ts","src/source/real-source-importer.service.ts","scripts/test-streamed-vod-inventory.mjs","src/ui/pages/ActivationPage.tsx","src/ui/pages/ActivationPage.css"]){
 rejects('STREAMED_VOD_UNAPPROVED_CONTENT_'+file.split('/').at(-1),'CANON_PROTECTED_CONTENT_CHANGED',overlay({[file]:current(file)+'\n// unapproved streaming mutation\n'}));
}
// Preserve all preceding controls and protect the single-transport amendment.
assert.equal(cases.length,147,'PREVIOUS_147_CONTROLS_MUST_RUN');
const singleTransportReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-LIVE-SINGLE-TRANSPORT.json';
rejects('SINGLE_TRANSPORT_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[singleTransportReceipt]:null}));
rejects('SINGLE_TRANSPORT_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[singleTransportReceipt]:current(singleTransportReceipt)+'\n'}));
for(const file of ["android/app/src/main/java/com/xandeflix/prebuilt/player/NativePlayerActivity.java","android/app/src/main/java/com/xandeflix/prebuilt/player/NativeAndroidPlayerPlugin.java","scripts/test-live-single-transport.mjs"]){
 rejects('SINGLE_TRANSPORT_SILENT_TAMPER_'+file.split('/').at(-1),'CANON_PROTECTED_CONTENT_CHANGED',overlay({[file]:current(file)+'\n// unapproved transport mutation\n'}));
}
// Network diagnostics preserves every preceding control and adds protection.
assert.equal(cases.length,152,'PREVIOUS_152_CONTROLS_MUST_RUN');
const networkReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-NETWORK-DIAGNOSTICS.json';
rejects('NETWORK_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[networkReceipt]:null}));
rejects('NETWORK_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[networkReceipt]:current(networkReceipt)+'\n'}));
for(const file of ["src/network/diagnostic-policy.ts","src/network/network-status.ts","src/network/source-connections.ts","src/ui/components/ConnectionIndicator.tsx","src/ui/components/NetworkSettings.tsx","src/ui/components/NetworkDiagnostics.css","src/ui/pages/SettingsPage.tsx","src/ui/pages/LiveTvPage.tsx","src/ui/pages/LiveTvPage.css","android/app/src/main/java/com/xandeflix/prebuilt/MainActivity.java","android/app/src/main/java/com/xandeflix/prebuilt/network/NetworkStatusPlugin.java","scripts/test-network-diagnostics.mjs","android/app/src/test/java/com/xandeflix/prebuilt/network/NetworkStatusPluginTest.java","scripts/test-canonical-regression.mjs"]){
 rejects('NETWORK_UNAPPROVED_CONTENT_'+file,'CANON_PROTECTED_CONTENT_CHANGED',overlay({[file]:current(file)+'\n// unapproved diagnostics mutation\n'}));
}
// Visual amendment retains every preceding control and all suites.
assert.equal(cases.length,168,'PREVIOUS_168_CONTROLS_MUST_RUN');
const networkUiReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-NETWORK-UI-POLISH.json';
rejects('NETWORK_UI_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[networkUiReceipt]:null}));
rejects('NETWORK_UI_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[networkUiReceipt]:current(networkUiReceipt)+'\n'}));
// Live network actions retain all earlier cases and add receipt/new-module guards.
assert.equal(cases.length,170,'PREVIOUS_170_CONTROLS_MUST_RUN');
const liveNetworkReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-LIVE-NETWORK-ACTIONS.json';
rejects('LIVE_NETWORK_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[liveNetworkReceipt]:null}));
rejects('LIVE_NETWORK_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[liveNetworkReceipt]:current(liveNetworkReceipt)+'\n'}));
rejects('LIVE_NETWORK_BUTTON_SILENT_MUTATION','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/components/NetworkConnectionButton.tsx':current('src/ui/components/NetworkConnectionButton.tsx')+'\n// unapproved modal change\n'}));
// TV Cast sender visibility keeps the existing 173 controls and all suites.
assert.equal(cases.length,173,'PREVIOUS_173_CONTROLS_MUST_RUN');
const tvCastReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-TV-CAST-SENDER-HIDDEN.json';
rejects('TV_CAST_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[tvCastReceipt]:null}));
rejects('TV_CAST_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[tvCastReceipt]:current(tvCastReceipt)+'\n'}));
rejects('TV_CAST_LIVE_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/pages/LiveTvPage.tsx':current('src/ui/pages/LiveTvPage.tsx')+'\n// unapproved sender UI mutation\n'}));
// Release-label metadata recovery preserves all 176 earlier controls.
assert.equal(cases.length,176,'PREVIOUS_176_CONTROLS_MUST_RUN');
const releaseTagsReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-TMDB-RELEASE-TAGS.json';
rejects('RELEASE_TAGS_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[releaseTagsReceipt]:null}));
rejects('RELEASE_TAGS_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[releaseTagsReceipt]:current(releaseTagsReceipt)+'\n'}));
rejects('RELEASE_TAGS_UNAPPROVED_NORMALIZER','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/artwork/tmdb-metadata.service.ts':current('src/artwork/tmdb-metadata.service.ts')+'\n// unapproved normalization change\n'}));
// Hidden VOD shortcuts preserve every preceding control and visible-navigation suite.
assert.equal(cases.length,179,'PREVIOUS_179_CONTROLS_MUST_RUN');
const vodDpadReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-VOD-DPAD-HIDDEN-CONTROLS.json';
rejects('VOD_DPAD_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[vodDpadReceipt]:null}));
rejects('VOD_DPAD_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[vodDpadReceipt]:current(vodDpadReceipt)+'\n'}));
rejects('VOD_DPAD_CONTROLLER_UNAPPROVED','CANON_PROTECTED_CONTENT_CHANGED',overlay({'android/app/src/main/java/com/xandeflix/prebuilt/player/VodDpadController.java':current('android/app/src/main/java/com/xandeflix/prebuilt/player/VodDpadController.java')+'\n// unapproved hidden shortcut change\n'}));
// Expanded-card previews preserve every previous case and suite.
assert.equal(cases.length,182,'PREVIOUS_182_CONTROLS_MUST_RUN');
const expandedReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-DPAD-EXPANDED-CARDS-AUTOPREVIEW-01.json';
rejects('EXPANDED_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[expandedReceipt]:null}));
rejects('EXPANDED_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[expandedReceipt]:current(expandedReceipt)+'\n'}));
rejects('EXPANDED_SESSION_UNAPPROVED','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/card-preview-session.ts':current('src/ui/card-preview-session.ts')+'\n// unapproved preview mutation\n'}));
// Preserve every preceding control and suite.
assert.equal(cases.length,185,'PREVIOUS_185_CONTROLS_MUST_RUN');
const homeCarouselReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-HOME-DPAD-CAROUSEL-PREVIEW-PAGINATION-02.json';
rejects('HOME_CAROUSEL_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[homeCarouselReceipt]:null}));
rejects('HOME_CAROUSEL_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[homeCarouselReceipt]:current(homeCarouselReceipt)+'\n'}));
rejects('HOME_PAGINATION_UNAPPROVED','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/rail-pagination.ts':current('src/ui/rail-pagination.ts')+'\n// silent mutation\n'}));
// Scope/grid amendment preserves every preceding control and all31 suites.
assert.equal(cases.length,188,'PREVIOUS_188_CONTROLS_MUST_RUN');
const cardScopeReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-DPAD-CARD-SCOPE-SEEALL-GRID-01.json';
rejects('CARD_SCOPE_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[cardScopeReceipt]:null}));
rejects('CARD_SCOPE_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[cardScopeReceipt]:current(cardScopeReceipt)+'\n'}));
rejects('CARD_SCOPE_UNAPPROVED_CONTROLLER','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/expanded-card-controller.ts':current('src/ui/expanded-card-controller.ts')+'\n// unauthorized scope\n'}));
rejects('SEEALL_UNAPPROVED_GRID','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/components/VirtualCatalogGrid.tsx':current('src/ui/components/VirtualCatalogGrid.tsx')+'\n// unauthorized grid\n'}));
assert.equal(cases.length,192,'PREVIOUS_192_CONTROLS_MUST_RUN');
const uiRecoveryReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-XANDEFLIX-UI-PERFORMANCE-RECOVERY-03.json';
rejects('UI_RECOVERY_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[uiRecoveryReceipt]:null}));
rejects('UI_RECOVERY_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[uiRecoveryReceipt]:current(uiRecoveryReceipt)+'\n'}));
rejects('UI_RECOVERY_SILENT_REPEAT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/dpad-repeat.ts':current('src/ui/dpad-repeat.ts')+'\n// unauthorized change\n'}));
rejects('UI_RECOVERY_SILENT_SEARCH_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/search-dpad-navigation.ts':current('src/ui/search-dpad-navigation.ts')+'\n// unauthorized change\n'}));
assert.equal(cases.length,196,'PREVIOUS_196_CONTROLS_MUST_RUN');
const introReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-XANDEFLIX-APP-INTRO-BRANDING-07.json';
rejects('INTRO_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[introReceipt]:null}));
rejects('INTRO_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[introReceipt]:current(introReceipt)+'\n'}));
rejects('INTRO_NATIVE_SILENT_MUTATION','CANON_PROTECTED_CONTENT_CHANGED',overlay({'android/app/src/main/java/com/xandeflix/prebuilt/intro/AppIntroController.java':current('android/app/src/main/java/com/xandeflix/prebuilt/intro/AppIntroController.java')+'\n// unauthorized change\n'}));
const corruptedIntro=Buffer.from(original.read('android/app/src/main/res/raw/intro_horizontal.mp4'));corruptedIntro[0]^=1;
rejects('INTRO_LOCAL_VIDEO_TAMPER_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',overlay({'android/app/src/main/res/raw/intro_horizontal.mp4':corruptedIntro}));
rejects('INTRO_BOOT_GATE_BYPASS_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/intro-main.ts':current('src/intro-main.ts').replace('waitForAppIntro()','Promise.resolve()')}));
assert.equal(cases.length,201,'PREVIOUS_201_CONTROLS_MUST_RUN');
const videoOnlyReceipt=AUTHORIZATION_DIRECTORY+'CANON-01-XANDEFLIX-INTRO-VIDEO-ONLY-07-R1.json';
rejects('VIDEO_ONLY_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[videoOnlyReceipt]:null}));
rejects('VIDEO_ONLY_LAYOUT_TAMPER_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',overlay({'android/app/src/main/res/layout/app_intro.xml':current('android/app/src/main/res/layout/app_intro.xml').replace('</FrameLayout>','<Button android:id="@+id/intro_skip" /></FrameLayout>')}));
rejects('VIDEO_ONLY_LAUNCH_RESOURCE_TAMPER_BLOCKS','CANON_PROTECTED_CONTENT_CHANGED',overlay({'android/app/src/main/res/drawable/intro_launch_blank.xml':current('android/app/src/main/res/drawable/intro_launch_blank.xml').replace('#00000000','#FFFFFFFF')}));
// REV02 preserves the preceding controls and protects the previously unpinned Preview workflow.
const rev02Gate='XANDEFLIX-VERCEL-PREBUILT-DEPLOY-01-REV02',rev02Receipt=AUTHORIZATION_DIRECTORY+rev02Gate+'.json';
const previewWorkflow='.github/workflows/vercel-preview-deploy.yml';
rejects('REV02_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[rev02Receipt]:null}));
rejects('REV02_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[rev02Receipt]:current(rev02Receipt)+'\n'}));
rejects('REV02_PREVIEW_WORKFLOW_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[previewWorkflow]:null}));
rejects('REV02_PREVIEW_WORKFLOW_MUTATION','CANON_PROTECTED_CONTENT_CHANGED',overlay({[previewWorkflow]:current(previewWorkflow)+'\n# unapproved change'}));
const unsafePreview=current(previewWorkflow).replace('node scripts/vercel-preview-deploy-contract.mjs deploy','vercel deploy --prod');
const previewUnsafeGrant={...approval,gate:'PREVIEW-NEGATIVE',testChangesReviewed:true,supersedes:{[previewWorkflow]:'XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01'},changes:[{path:previewWorkflow,before:blobHash(previewWorkflow,current(previewWorkflow)),after:blobHash(previewWorkflow,unsafePreview)}]};
rejects('REV02_HASH_GRANT_CANNOT_AUTHORIZE_PRODUCTION','CANON_PREVIEW_WORKFLOW_INVALID',overlay(additionalAuthorization(previewUnsafeGrant,{[previewWorkflow]:unsafePreview},previewUnsafeGrant.gate)));
// Preserve all REV02 controls and bind the project-scope amendment to its predecessor.
assert.equal(cases.length,209,'PREVIOUS_209_CONTROLS_MUST_RUN');
const enablementGate='XANDEFLIX-VERCEL-ADMIN-ENABLEMENT-01',enablementReceipt=AUTHORIZATION_DIRECTORY+enablementGate+'.json';
rejects('ENABLEMENT_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[enablementReceipt]:null}));
rejects('ENABLEMENT_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[enablementReceipt]:current(enablementReceipt)+'\n'}));
rejects('ENABLEMENT_PROJECT_LINK_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({[PREBUILT_SCRIPT]:current(PREBUILT_SCRIPT)+'\n// unapproved link change\n'}));
// CLI compatibility preserves all 212 preceding controls and binds the
// Preview-only native CLI amendment to its predecessor receipts.
assert.equal(cases.length,212,'PREVIOUS_212_CONTROLS_MUST_RUN');
const cliCompatGate='XANDEFLIX-VERCEL-CLI-COMPATIBILITY-01',cliCompatReceipt=AUTHORIZATION_DIRECTORY+cliCompatGate+'.json';
rejects('CLI_COMPATIBILITY_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[cliCompatReceipt]:null}));
rejects('CLI_COMPATIBILITY_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[cliCompatReceipt]:current(cliCompatReceipt)+'\n'}));
rejects('CLI_COMPATIBILITY_PREVIEW_CONTRACT_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'scripts/vercel-preview-deploy-contract.mjs':current('scripts/vercel-preview-deploy-contract.mjs')+'\n// unapproved CLI change\n'}));
// A22 route fix preserves all 215 preceding controls and binds the exact
// CLI 64.7.0 error-phase amendment to its predecessor receipts.
assert.equal(cases.length,215,'PREVIOUS_215_CONTROLS_MUST_RUN');
const a22RouteFixGate='XANDEFLIX-VERCEL-A22-ROUTE-FIX-01',a22RouteFixReceipt=AUTHORIZATION_DIRECTORY+a22RouteFixGate+'.json';
rejects('A22_ROUTE_FIX_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[a22RouteFixReceipt]:null}));
rejects('A22_ROUTE_FIX_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[a22RouteFixReceipt]:current(a22RouteFixReceipt)+'\n'}));
rejects('A22_ROUTE_FIX_CONTRACT_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({[PREBUILT_SCRIPT]:current(PREBUILT_SCRIPT)+'\n// unapproved route change\n'}));
// Preview pagination fix preserves all 218 preceding controls and binds
// the exact two-query listing amendment to its predecessor receipts.
assert.equal(cases.length,218,'PREVIOUS_218_CONTROLS_MUST_RUN');
const paginationFixGate='XANDEFLIX-VERCEL-PREVIEW-PAGINATION-FIX-01',paginationFixReceipt=AUTHORIZATION_DIRECTORY+paginationFixGate+'.json';
rejects('PREVIEW_PAGINATION_FIX_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[paginationFixReceipt]:null}));
rejects('PREVIEW_PAGINATION_FIX_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[paginationFixReceipt]:current(paginationFixReceipt)+'\n'}));
rejects('PREVIEW_PAGINATION_FIX_CONTRACT_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'scripts/vercel-preview-deploy-contract.mjs':current('scripts/vercel-preview-deploy-contract.mjs')+'\n// unapproved pagination change\n'}));
// Dependency security preserves all 221 preceding controls and binds the
// exact lockfile/override/Vite-pin amendment to its predecessor receipts.
assert.equal(cases.length,221,'PREVIOUS_221_CONTROLS_MUST_RUN');
const dependencySecurityGate='XANDEFLIX-DEPENDENCY-SECURITY-01',dependencySecurityReceipt=AUTHORIZATION_DIRECTORY+dependencySecurityGate+'.json';
rejects('DEPENDENCY_SECURITY_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[dependencySecurityReceipt]:null}));
rejects('DEPENDENCY_SECURITY_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[dependencySecurityReceipt]:current(dependencySecurityReceipt)+'\n'}));
rejects('DEPENDENCY_SECURITY_LOCK_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'package-lock.json':current('package-lock.json')+'\n'}));
rejects('DEPENDENCY_SECURITY_OVERRIDE_TAMPER','CANON_PACKAGE_OR_DEPENDENCIES_CHANGED',overlay({'package.json':editPackage(p=>p.overrides={tar:'7.5.24'})}));
assert.equal(cases.length,225,'PREVIOUS_225_CONTROLS_MUST_RUN');
const uiBaselineGate='XANDEFLIX-UI-BASELINE-HOMOLOGATION-01',uiBaselineReceipt=AUTHORIZATION_DIRECTORY+uiBaselineGate+'.json';
rejects('UI_BASELINE_HOMOLOGATION_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[uiBaselineReceipt]:null}));
rejects('UI_BASELINE_HOMOLOGATION_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[uiBaselineReceipt]:current(uiBaselineReceipt)+'\n'}));
rejects('UI_BASELINE_FIRETV_CSS_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/index.css':current('src/index.css')+'\n/* unapproved css change */\n'}));
const tempHygieneGate='XANDEFLIX-TEST-TEMP-HYGIENE-01',tempHygieneReceipt=AUTHORIZATION_DIRECTORY+tempHygieneGate+'.json';
rejects('TEST_TEMP_HYGIENE_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[tempHygieneReceipt]:null}));
rejects('TEST_TEMP_HYGIENE_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[tempHygieneReceipt]:current(tempHygieneReceipt)+'\n'}));
rejects('TEST_TEMP_HYGIENE_HELPER_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'scripts/chrome-temp-profile.mjs':current('scripts/chrome-temp-profile.mjs')+'\n// unapproved hygiene change\n'}));
assert.equal(cases.length,231,'PREVIOUS_231_CONTROLS_MUST_RUN');
const firetvVirtGate='XANDEFLIX-FIRETV-RAIL-VIRTUALIZATION-01',firetvVirtReceipt=AUTHORIZATION_DIRECTORY+firetvVirtGate+'.json';
rejects('FIRETV_RAIL_VIRT_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[firetvVirtReceipt]:null}));
rejects('FIRETV_RAIL_VIRT_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[firetvVirtReceipt]:current(firetvVirtReceipt)+'\n'}));
rejects('FIRETV_RAIL_VIRT_WINDOW_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/firetv-rail-window.ts':current('src/ui/firetv-rail-window.ts')+'\n// unapproved virt change\n'}));
assert.equal(cases.length,234,'PREVIOUS_234_CONTROLS_MUST_RUN');
const firetvMediaGate='XANDEFLIX-FIRETV-MEDIA-GPU-OPTIMIZATION-01',firetvMediaReceipt=AUTHORIZATION_DIRECTORY+firetvMediaGate+'.json';
rejects('FIRETV_MEDIA_GPU_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[firetvMediaReceipt]:null}));
rejects('FIRETV_MEDIA_GPU_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[firetvMediaReceipt]:current(firetvMediaReceipt)+'\n'}));
rejects('FIRETV_MEDIA_BUDGET_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/firetv-media-budget.ts':current('src/ui/firetv-media-budget.ts')+'\n// unapproved media budget change\n'}));
assert.equal(cases.length,237,'PREVIOUS_237_CONTROLS_MUST_RUN');
const firetvFocusGate='XANDEFLIX-FIRETV-VIRTUALIZED-RAIL-FOCUS-RESTORATION-01',firetvFocusReceipt=AUTHORIZATION_DIRECTORY+firetvFocusGate+'.json';
rejects('FIRETV_FOCUS_RESTORE_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[firetvFocusReceipt]:null}));
rejects('FIRETV_FOCUS_RESTORE_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[firetvFocusReceipt]:current(firetvFocusReceipt)+'\n'}));
rejects('FIRETV_FOCUS_RESTORE_WINDOW_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/components/VirtualizedHomeRails.tsx':current('src/ui/components/VirtualizedHomeRails.tsx')+'\n// unapproved focus restore change\n'}));
assert.equal(cases.length,240,'PREVIOUS_240_CONTROLS_MUST_RUN');
const firetvSeriesFocusGate='XANDEFLIX-FIRETV-SERIES-RAIL-DPAD-FOCUS-RECOVERY-01',firetvSeriesFocusReceipt=AUTHORIZATION_DIRECTORY+firetvSeriesFocusGate+'.json';
rejects('FIRETV_SERIES_FOCUS_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[firetvSeriesFocusReceipt]:null}));
rejects('FIRETV_SERIES_FOCUS_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[firetvSeriesFocusReceipt]:current(firetvSeriesFocusReceipt)+'\n'}));
rejects('FIRETV_SERIES_FOCUS_CAT_CAROUSEL_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/components/CategoryCarouselRail.tsx':current('src/ui/components/CategoryCarouselRail.tsx')+'\n// unapproved category carousel change\n'}));
assert.equal(cases.length,243,'PREVIOUS_243_CONTROLS_MUST_RUN');
const firetvVertAlignGate='XANDEFLIX-FIRETV-DPAD-VERTICAL-ALIGNMENT-01',firetvVertAlignReceipt=AUTHORIZATION_DIRECTORY+firetvVertAlignGate+'.json';
rejects('FIRETV_VERT_ALIGN_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[firetvVertAlignReceipt]:null}));
rejects('FIRETV_VERT_ALIGN_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[firetvVertAlignReceipt]:current(firetvVertAlignReceipt)+'\n'}));
rejects('FIRETV_VERT_ALIGN_DPAD_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/hooks/useDpadNavigation.ts':current('src/ui/hooks/useDpadNavigation.ts')+'\n// unapproved vertical align change\n'}));
assert.equal(cases.length,246,'PREVIOUS_246_CONTROLS_MUST_RUN');
const consolidatedGate='XANDEFLIX-CONSOLIDATED-UI-AND-PRODUCTION-ALIGNMENT-01',consolidatedReceipt=AUTHORIZATION_DIRECTORY+consolidatedGate+'.json';
rejects('CONSOLIDATED_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[consolidatedReceipt]:null}));
rejects('CONSOLIDATED_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[consolidatedReceipt]:current(consolidatedReceipt)+'\n'}));
rejects('CONSOLIDATED_APP_BACK_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/App.tsx':current('src/App.tsx')+'\n// unapproved consolidated change\n'}));
assert.equal(cases.length,249,'PREVIOUS_249_CONTROLS_MUST_RUN');
const nextEpisodeWakeGate='XANDEFLIX-NEXT-EPISODE-WEBVIEW-WAKE-01',nextEpisodeWakeReceipt=AUTHORIZATION_DIRECTORY+nextEpisodeWakeGate+'.json';
rejects('NEXT_EPISODE_WAKE_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[nextEpisodeWakeReceipt]:null}));
rejects('NEXT_EPISODE_WAKE_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[nextEpisodeWakeReceipt]:current(nextEpisodeWakeReceipt)+'\n'}));
rejects('NEXT_EPISODE_WAKE_SESSION_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/control-plane/client/playback-session.service.ts':current('src/control-plane/client/playback-session.service.ts')+'\n// unapproved session change\n'}));
assert.equal(cases.length,252,'PREVIOUS_252_CONTROLS_MUST_RUN');
const sessionHardeningGate='XANDEFLIX-PLAYBACK-SESSION-RECONCILIATION-HARDENING-01',sessionHardeningReceipt=AUTHORIZATION_DIRECTORY+sessionHardeningGate+'.json';
rejects('SESSION_HARDENING_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[sessionHardeningReceipt]:null}));
rejects('SESSION_HARDENING_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[sessionHardeningReceipt]:current(sessionHardeningReceipt)+'\n'}));
rejects('SESSION_HARDENING_SERVICE_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/control-plane/client/playback-session.service.ts':current('src/control-plane/client/playback-session.service.ts')+'\n// unapproved session hardening change\n'}));
assert.equal(cases.length,255,'PREVIOUS_255_CONTROLS_MUST_RUN');
const uiRef04Gate='XANDEFLIX-UI-REFINEMENT-04-CONSOLIDATION-01',uiRef04Receipt=AUTHORIZATION_DIRECTORY+uiRef04Gate+'.json';
rejects('UI_REF04_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[uiRef04Receipt]:null}));
rejects('UI_REF04_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[uiRef04Receipt]:current(uiRef04Receipt)+'\n'}));
rejects('UI_REF04_PLAYER_HEADER_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'android/app/src/main/java/com/xandeflix/prebuilt/player/PlayerControls.java':current('android/app/src/main/java/com/xandeflix/prebuilt/player/PlayerControls.java')+'\n// unapproved player header change\n'}));
assert.equal(cases.length,258,'PREVIOUS_258_CONTROLS_MUST_RUN');
const epMetaUnifGate='XANDEFLIX-PLAYER-EPISODE-METADATA-UNIFICATION-01',epMetaUnifReceipt=AUTHORIZATION_DIRECTORY+epMetaUnifGate+'.json';
rejects('EP_META_UNIF_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[epMetaUnifReceipt]:null}));
rejects('EP_META_UNIF_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[epMetaUnifReceipt]:current(epMetaUnifReceipt)+'\n'}));
rejects('EP_META_UNIF_RESOLVER_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/playback/episode-metadata-resolver.ts':current('src/playback/episode-metadata-resolver.ts')+'\n// unapproved episode metadata change\n'}));
assert.equal(cases.length,261,'PREVIOUS_261_CONTROLS_MUST_RUN');
const epResumeThresholdGate='XANDEFLIX-SERIES-EPISODE-RESUME-THRESHOLD-01',epResumeThresholdReceipt=AUTHORIZATION_DIRECTORY+epResumeThresholdGate+'.json';
rejects('EP_RESUME_THRESHOLD_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[epResumeThresholdReceipt]:null}));
rejects('EP_RESUME_THRESHOLD_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[epResumeThresholdReceipt]:current(epResumeThresholdReceipt)+'\n'}));
rejects('EP_RESUME_THRESHOLD_PAGE_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/pages/SeriesDetailPage.tsx':current('src/ui/pages/SeriesDetailPage.tsx')+'\n// unapproved series detail resume threshold change\n'}));
assert.equal(cases.length,264,'PREVIOUS_264_CONTROLS_MUST_RUN');
const premergeGate='XANDEFLIX-FINAL-UI-AND-PLAYBACK-PREMERGE-01',premergeReceipt=AUTHORIZATION_DIRECTORY+premergeGate+'.json';
rejects('PREMERGE_CONCURRENCY_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[premergeReceipt]:null}));
rejects('PREMERGE_CONCURRENCY_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[premergeReceipt]:current(premergeReceipt)+'\n'}));
rejects('PREMERGE_CONCURRENCY_PLAYBACK_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/playback/playback.service.ts':current('src/playback/playback.service.ts')+'\n// unapproved premerge concurrency change\n'}));
assert.equal(cases.length,267,'PREVIOUS_267_CONTROLS_MUST_RUN');
const legacyMigGate='XANDEFLIX-LEGACY-DATA-MIGRATION-AND-SIGNATURE-CONTINUITY-01',legacyMigReceipt=AUTHORIZATION_DIRECTORY+legacyMigGate+'.json';
rejects('LEGACY_MIGRATION_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[legacyMigReceipt]:null}));
rejects('LEGACY_MIGRATION_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[legacyMigReceipt]:current(legacyMigReceipt)+'\n'}));
rejects('LEGACY_MIGRATION_BOOT_COORDINATOR_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/bootstrap/boot-sync-coordinator.ts':current('src/bootstrap/boot-sync-coordinator.ts')+'\n// unapproved legacy migration boot change\n'}));
assert.equal(cases.length,270,'PREVIOUS_270_CONTROLS_MUST_RUN');
const rel54Gate='XANDEFLIX-RELEASE-1-0-54-SIDELOAD-CONTINUITY-01',rel54Receipt=AUTHORIZATION_DIRECTORY+rel54Gate+'.json';
rejects('REL54_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[rel54Receipt]:null}));
rejects('REL54_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[rel54Receipt]:current(rel54Receipt)+'\n'}));
rejects('REL54_VERSION_SILENT_CHANGE','CANON_VERSION_GATE_REQUIRED',overlay({[gradle]:current(gradle).replace('versionCode 62','versionCode 63')}));
assert.equal(cases.length,273,'PREVIOUS_273_CONTROLS_MUST_RUN');
const pubChanGate='XANDEFLIX-1-0-54-PUBLIC-CHANNEL-UPGRADE-FINAL-01',pubChanReceipt=AUTHORIZATION_DIRECTORY+pubChanGate+'.json';
rejects('PUB_CHAN_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[pubChanReceipt]:null}));
rejects('PUB_CHAN_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[pubChanReceipt]:current(pubChanReceipt)+'\n'}));
rejects('PUB_CHAN_MIGRATION_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/bootstrap/legacy-personal-migration.ts':current('src/bootstrap/legacy-personal-migration.ts')+'\n// unapproved pre-prepare migration change\n'}));
const cloudGate='XANDEFLIX-ANDROID-CLOUD-BUILD-01',cloudReceipt=AUTHORIZATION_DIRECTORY+cloudGate+'.json';
rejects('ANDROID_CLOUD_BUILD_01_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[cloudReceipt]:null}));
rejects('ANDROID_CLOUD_BUILD_01_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[cloudReceipt]:current(cloudReceipt)+'\n'}));
rejects('ANDROID_CLOUD_BUILD_01_SOURCE_BUTTON_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/ui/components/ActiveSourceSettings.tsx':current('src/ui/components/ActiveSourceSettings.tsx')+'\n// unapproved source button change\n'}));
const resGate='XANDEFLIX-DEVICE-ACTIVATION-RESILIENCE-01',resReceipt=AUTHORIZATION_DIRECTORY+resGate+'.json';
rejects('DEVICE_ACTIVATION_RESILIENCE_01_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[resReceipt]:null}));
rejects('DEVICE_ACTIVATION_RESILIENCE_01_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[resReceipt]:current(resReceipt)+'\n'}));
rejects('DEVICE_ACTIVATION_RESILIENCE_01_SYNC_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/control-plane/client/device-activation-sync.service.ts':current('src/control-plane/client/device-activation-sync.service.ts')+'\n// unapproved resilience change\n'}));
const resRev05Gate='XANDEFLIX-DEVICE-ACTIVATION-RESILIENCE-01-REV05',resRev05Receipt=AUTHORIZATION_DIRECTORY+resRev05Gate+'.json';
rejects('DEVICE_ACTIVATION_RESILIENCE_01_REV05_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[resRev05Receipt]:null}));
rejects('DEVICE_ACTIVATION_RESILIENCE_01_REV05_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[resRev05Receipt]:current(resRev05Receipt)+'\n'}));
rejects('DEVICE_ACTIVATION_RESILIENCE_01_REV05_C11_TEST_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'scripts/test-c11-new-device-activation.mjs':current('scripts/test-c11-new-device-activation.mjs')+'\n// unapproved c11 test change\n'}));
const dualGate='XANDEFLIX-DUAL-ACTIVATION-01',dualReceipt=AUTHORIZATION_DIRECTORY+dualGate+'.json';
rejects('DUAL_ACTIVATION_01_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[dualReceipt]:null}));
rejects('DUAL_ACTIVATION_01_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[dualReceipt]:current(dualReceipt)+'\n'}));
rejects('DUAL_ACTIVATION_01_EDGE_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'supabase/functions/device-public-activation/index.ts':current('supabase/functions/device-public-activation/index.ts')+'\n// unapproved dual activation change\n'}));
const liveEpgGate='XANDEFLIX-LIVE-PLAYBACK-EPG-01',liveEpgReceipt=AUTHORIZATION_DIRECTORY+liveEpgGate+'.json';
rejects('LIVE_PLAYBACK_EPG_01_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[liveEpgReceipt]:null}));
rejects('LIVE_PLAYBACK_EPG_01_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[liveEpgReceipt]:current(liveEpgReceipt)+'\n'}));
rejects('LIVE_PLAYBACK_EPG_01_DIAGNOSTIC_SILENT_CHANGE','CANON_PROTECTED_CONTENT_CHANGED',overlay({'src/playback/live-playback-diagnostic.ts':current('src/playback/live-playback-diagnostic.ts')+'\n// unapproved live diagnostic change\n'}));
const liveEpgRev05Gate='XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV05',liveEpgRev05Receipt=AUTHORIZATION_DIRECTORY+liveEpgRev05Gate+'.json';
rejects('LIVE_PLAYBACK_EPG_01_REV05_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[liveEpgRev05Receipt]:null}));
rejects('LIVE_PLAYBACK_EPG_01_REV05_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[liveEpgRev05Receipt]:current(liveEpgRev05Receipt)+'\n'}));
const liveEpgRev07Gate='XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV07',liveEpgRev07Receipt=AUTHORIZATION_DIRECTORY+liveEpgRev07Gate+'.json';
rejects('LIVE_PLAYBACK_EPG_01_REV07_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[liveEpgRev07Receipt]:null}));
rejects('LIVE_PLAYBACK_EPG_01_REV07_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[liveEpgRev07Receipt]:current(liveEpgRev07Receipt)+'\n'}));
const liveEpgRev08Gate='XANDEFLIX-LIVE-PLAYBACK-EPG-01-REV08',liveEpgRev08Receipt=AUTHORIZATION_DIRECTORY+liveEpgRev08Gate+'.json';
rejects('LIVE_PLAYBACK_EPG_01_REV08_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[liveEpgRev08Receipt]:null}));
rejects('LIVE_PLAYBACK_EPG_01_REV08_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[liveEpgRev08Receipt]:current(liveEpgRev08Receipt)+'\n'}));
const seriesDetailsRev01Gate='XANDEFLIX-SERIES-DETAILS-01-REV01',seriesDetailsRev01Receipt=AUTHORIZATION_DIRECTORY+seriesDetailsRev01Gate+'.json';
rejects('SERIES_DETAILS_01_REV01_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[seriesDetailsRev01Receipt]:null}));
rejects('SERIES_DETAILS_01_REV01_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[seriesDetailsRev01Receipt]:current(seriesDetailsRev01Receipt)+'\n'}));
const managedSignalRev01Gate='XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV01',managedSignalRev01Receipt=AUTHORIZATION_DIRECTORY+managedSignalRev01Gate+'.json';
rejects('MANAGED_SIGNAL_INDEX_01_REV01_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[managedSignalRev01Receipt]:null}));
rejects('MANAGED_SIGNAL_INDEX_01_REV01_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[managedSignalRev01Receipt]:current(managedSignalRev01Receipt)+'\n'}));
const managedSignalRev02Gate='XANDEFLIX-MANAGED-SIGNAL-INDEX-01-REV02',managedSignalRev02Receipt=AUTHORIZATION_DIRECTORY+managedSignalRev02Gate+'.json';
rejects('MANAGED_SIGNAL_INDEX_01_REV02_RECEIPT_REQUIRED','CANON_REQUIRED_FILE_MISSING',overlay({[managedSignalRev02Receipt]:null}));
rejects('MANAGED_SIGNAL_INDEX_01_REV02_RECEIPT_IMMUTABLE','CANON_REGISTERED_RECEIPT_CHANGED',overlay({[managedSignalRev02Receipt]:current(managedSignalRev02Receipt)+'\n'}));
const results=[];
const suites=[...SUITES,['scripts/test-g10-delta-extensions-regression.mjs','G10_DELTA_EXTENSIONS_REGRESSION=PASS'],[SITE_BUILD_TEST,'SITE_BUILD_CONTRACT=PASS'],[A2_ARTIFACT_TEST,'A2_ARTIFACT_CONTRACT=PASS'],[PREBUILT_TEST,'A22_PREBUILT_CONTRACT=PASS'],['scripts/test-c105-directory-import.mjs','SOURCE_OUTPUT_FORMAT_REGRESSION=PASS'],['scripts/test-catalog-read-diagnostic.mjs','CATALOG_READ_DIAGNOSTIC=PASS'],['scripts/test-xui-m3u-kind-recovery.mjs','XUI_M3U_RECOVERY=PASS'],['scripts/test-catalog-physical-regressions.mjs','CATALOG_PHYSICAL_REGRESSIONS=PASS'],['scripts/test-series-poster-composition.mjs','SERIES_POSTER_COMPOSITION=PASS'],['scripts/test-tmdb-context-identity.mjs','TMDB_CONTEXT_IDENTITY=PASS'],['scripts/test-tmdb-subtitle-preview-recovery.mjs','TMDB_SUBTITLE_PREVIEW_RECOVERY=PASS'],['scripts/test-catalog-snapshot-retention.mjs','CATALOG_SNAPSHOT_RETENTION=PASS'],['scripts/test-detail-backdrop-recovery.mjs','DETAIL_BACKDROP_RECOVERY=PASS'],['scripts/test-streamed-vod-inventory.mjs','STREAMED_VOD_INVENTORY=PASS'],['scripts/test-c107-fire-hero-metadata.mjs','HERO_PLATFORM_METADATA=PASS'],['scripts/test-c107-watch-providers.mjs','HERO_PLATFORM_LOGOS=PASS'],['scripts/test-live-single-transport.mjs','SINGLE_TRANSPORT_PLAYBACK=PASS'],['scripts/test-network-diagnostics.mjs','NETWORK_DIAGNOSTICS=PASS'],['scripts/test-tmdb-release-tags.mjs','TMDB_RELEASE_TAGS=PASS'],['scripts/test-dpad-expanded-cards.mjs','DPAD_EXPANDED_CARDS=PASS'],['scripts/test-home-dpad-carousel-preview-pagination.mjs','HOME_DPAD_CAROUSEL_PREVIEW_PAGINATION=PASS'],['scripts/test-dpad-card-scope-seeall-grid.mjs','DPAD_CARD_SCOPE_SEEALL_GRID=PASS'],['scripts/test-ui-performance-recovery-03.mjs','UI_PERFORMANCE_RECOVERY_03=PASS'],['scripts/test-app-intro-branding-07.mjs','APP_INTRO_BRANDING_07=PASS'],['scripts/test-series-episode-return.mjs','SERIES_EPISODE_RETURN=PASS'],['scripts/test-trailer-containment-r4.mjs','TRAILER_CONTAINMENT_R4=PASS'],['scripts/test-tmdb-episode-enrichment.mjs','TMDB_EPISODE_ENRICHMENT=PASS'],['scripts/test-tmdb-episode-runtime-recovery.mjs','TMDB_EPISODE_RUNTIME_RECOVERY=PASS'],['scripts/test-episode-general-identity.mjs','EPISODE_GENERAL_IDENTITY=PASS'],['scripts/test-detail-hero-refinement.mjs','DETAIL_HERO_REFINEMENT=PASS'],['scripts/test-actor-profile.mjs','ACTOR_PROFILE=PASS'],['scripts/test-identity-hero-recovery.mjs','IDENTITY_HERO_RECOVERY=PASS'],['scripts/test-source-replacement-isolation.mjs','SOURCE_REPLACEMENT_ISOLATION=PASS'],['scripts/test-source-replacement-bootstrap.mjs','SOURCE_REPLACEMENT_BOOTSTRAP=PASS'],['scripts/test-source-replacement-ui.mjs','SOURCE_REPLACEMENT_UI=PASS'],['scripts/test-daily-trending-hero.mjs','HERO_TRENDS_TODAY=PASS'],['scripts/test-directory-live-fallback-recovery.mjs','DIRECTORY_LIVE_FALLBACK_RECOVERY=PASS'],['scripts/test-tv-search-keyboard.mjs','TV_SEARCH_KEYBOARD_01=PASS'],['scripts/test-firetv-gpu-home-stability.mjs','FIRETV_GPU_HOME_STABILITY_01=PASS'],['scripts/test-resolve-chrome.mjs','RESOLVE_CHROME_TESTS=6/6_PASS'],['scripts/test-vercel-preview-deploy-contract.mjs','VERCEL_PREVIEW_DEPLOY_CONTRACT=PASS'],['scripts/test-temp-profile-hygiene.mjs','TEST_TEMP_HYGIENE=PASS'],['scripts/test-firetv-rail-virtualization.mjs','FIRETV_RAIL_VIRTUALIZATION_01=PASS'],['scripts/test-firetv-media-gpu-budget.mjs','FIRETV_MEDIA_GPU_OPTIMIZATION_01=PASS'],['scripts/test-firetv-virtualized-rail-focus-restoration.mjs','FIRETV_VIRTUALIZED_RAIL_FOCUS_RESTORATION_01=PASS'],['scripts/test-firetv-series-rail-dpad-focus-recovery.mjs','FIRETV_SERIES_RAIL_DPAD_FOCUS_RECOVERY_01=PASS'],['scripts/test-firetv-dpad-vertical-alignment.mjs','FIRETV_DPAD_VERTICAL_ALIGNMENT_01=PASS'],['scripts/test-next-episode-webview-wake-and-continue-watching.mjs','NEXT_EPISODE_WAKE_AND_CONTINUE_WATCHING_01=PASS'],['scripts/test-playback-session-reconciliation-hardening.mjs','PLAYBACK_SESSION_RECONCILIATION_HARDENING_01=PASS'],['scripts/test-ui-refinement-04-consolidation.mjs','UI_REFINEMENT_04_CONSOLIDATION_01=PASS'],['scripts/test-player-episode-metadata-unification.mjs','PLAYER_EPISODE_METADATA_UNIFICATION_01=PASS'],['scripts/test-episode-navigation-concurrency-and-premerge.mjs','EPISODE_NAVIGATION_CONCURRENCY_PREMERGE_01=PASS'],['scripts/test-legacy-data-migration.mjs','LEGACY_DATA_MIGRATION_01=PASS'],['test-device-activation-resilience-real.mjs','DEVICE_ACTIVATION_RESILIENCE_REAL=PASS'],['scripts/test-adm-m3u-02-unified-source.mjs','ADM_M3U_02_UNIFIED_SOURCE_TESTS=16/16_PASS'],['scripts/test-adm-m3u-02-rev01-integrated.mjs','ADM_M3U_02_REV01_INTEGRATED_TESTS=5/5_PASS'],['scripts/test-dual-activation-01.mjs','DUAL_ACTIVATION_01_TESTS=9/9_PASS'],['scripts/test-dual-activation-homolog-guard.mjs','DUAL_ACTIVATION_HOMOLOG_GUARD_TESTS=4/4_PASS'],['scripts/test-post-activation-recovery-rev10.mjs','POST_ACTIVATION_RECOVERY_REV10_TESTS=5/5_PASS'],['scripts/test-live-playback-epg-01.mjs','LIVE_PLAYBACK_EPG_01=PASS']];
for(const[file,marker]of suites){
 const run=spawnSync(process.execPath,[path.join(root,file)],{cwd:root,encoding:'utf8',timeout:180000,maxBuffer:8*1024*1024});
 fs.writeFileSync(path.join(dir,path.basename(file)+'.log'),(run.stdout||'')+(run.stderr||''));
 if(run.error||run.signal||run.status!==0||!run.stdout?.includes(marker)){
  fs.writeFileSync(path.join(dir,'regression-result.json'),JSON.stringify({result:'FAIL',controls:cases,suites:results,failedSuite:file,exitCode:run.status,signal:run.signal,remainingSuites:suites.slice(results.length+1).map(x=>({file:x[0],result:'NOT_RUN'})),physicalTestPerformed:false,remoteWrites:0},null,2));console.error('REGRESSION_LOCK=FAIL '+file);
  // Safe CI telemetry: no arbitrary child stdout/stderr, tokens, source URLs or private values.
  const lastPassed=(run.stdout||'').split(/\r?\n/).filter(line=>/^PASS [A-Z][A-Z0-9_]*$/.test(line)).slice(-12);
  const errorCodes=[...new Set(((run.stderr||'')+'\n'+(run.stdout||'')).match(/\b(?:A22|CANON|ERR|GH)_[A-Z0-9_]+\b/g)||[])].slice(0,12);
  const errorKinds=[...new Set((run.stderr||'').match(/\b(?:AssertionError|TypeError|RangeError|ReferenceError|SyntaxError|ENOENT|EPERM|EACCES|ETIMEDOUT|ENOTDIR)\b/g)||[])].slice(0,8);
  console.error('CI_DIAG_FAILED_SUITE='+file);
  console.error('CI_DIAG_EXIT_CODE='+(Number.isInteger(run.status)?run.status:'NONE'));
  console.error('CI_DIAG_SIGNAL='+(run.signal||'NONE'));
  console.error('CI_DIAG_LAST_PASS='+lastPassed.join('|'));
  console.error('CI_DIAG_ERROR_CODES='+errorCodes.join('|'));
  console.error('CI_DIAG_ERROR_KINDS='+errorKinds.join('|'));
 }
 assert.ifError(run.error);assert.equal(run.signal,null,'SUITE_TIMEOUT '+file);assert.equal(run.status,0,'SUITE_FAILED '+file);assert(run.stdout.includes(marker),'SUITE_MARKER_MISSING '+file);results.push({file,result:'PASS'});console.log('SUITE_PASS '+file);
}
const result={result:'PASS',negativeAndEvolutionControls:cases.length-1,controls:cases,suites:results,physicalTestPerformed:false,remoteWrites:0};
fs.writeFileSync(path.join(dir,'regression-result.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({result:'PASS',controls:cases.length,suites:results.length}));console.log('CANON_REGRESSION_TESTS=PASS\nREGRESSION_LOCK=PASS');
