import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
function compile(path, ports={}) {
  const module={exports:{}};
  const source=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
  new Function('require','module','exports',source)(name=>name in ports?ports[name]:(()=>{throw Error('Missing '+name)})(),module,module.exports);
  return module.exports;
}
let pending=null, statusResult={success:false,code:'NETWORK'}, registerResult={success:false}, requestResult={success:false};
let registerCalls=0, requestCalls=0, telemetryCalls=0, lastRegisterActivationId=null;
const activation={
  getPendingActivation:()=>pending,
  checkStatus:async()=>statusResult,
  registerPermanentKey:async(params)=>{registerCalls++;lastRegisterActivationId=params.activationId;return registerResult;},
  requestActivation:async()=>{requestCalls++; if(requestResult.success) pending={activationId:requestResult.activationId,deviceId:'d1',activationStatusSecret:'s'}; return requestResult;},
};
const svc=compile('src/control-plane/client/device-activation-sync.service.ts',{
  '../../device/device-identity.service.ts':{DeviceIdentityService:{
    getOrCreateIdentity:async()=>({deviceId:'d1',displayCode:'XF-AAAA-BBBB',deviceType:'TV',deviceLabel:'TV'}),
    getOrCreateInstallationIdentity:async()=>({installationId:'i1'}),
    getOrCreateDeviceActivationKey:async()=>({rawActivationKey:'123456',activationKeyHash:'h'}),
    loadActivationState:async()=>null}},
  './device-pairing.service.ts':{getDevicePairingService:()=>({getOrCreateDeviceToken:async()=>({deviceTokenHash:'th'})})},
  './device-activation.service.ts':{getDeviceActivationService:()=>activation},
  './control-plane-client.ts':{getControlPlaneClient:()=>undefined},
  './installation-registry.service.ts':{InstallationRegistryService:{reportInstallationBestEffort:async()=>{telemetryCalls++;return null;}}},
  './activation-timeout.ts':{activationDeadline:fn=>fn()},
  '../../web-production/session-context.ts':{isPublicConsumerWeb:()=>false},
});
let diagUpdates=0; svc.subscribeRegistrationDiagnostic(()=>diagUpdates++);
// telemetry failure + request failure -> backoff
assert.equal(await svc.ensurePendingDeviceActivationRequest(true),false);
assert.equal(telemetryCalls,1); assert.ok(svc.getRegistrationState().attempts>=1);
assert.ok(svc.getLastRegistrationDiagnostic().length>0); assert.ok(diagUpdates>0);
// backoff blocks non-force
const callsBefore=requestCalls;
assert.equal(await svc.ensurePendingDeviceActivationRequest(false),false);
assert.equal(requestCalls,callsBefore,'backoff blocks');
// recovery: request ok, register fails then succeeds
requestResult={success:true,activationId:'a1'}; registerResult={success:false};
assert.equal(await svc.ensurePendingDeviceActivationRequest(true),false);
statusResult={success:true,status:'PENDING'}; registerResult={success:true};
assert.equal(await svc.ensurePendingDeviceActivationRequest(true),true);
const regBefore=registerCalls;
assert.equal(await svc.ensurePendingDeviceActivationRequest(true),true);
assert.equal(registerCalls,regBefore,'no duplicates after confirmation');
// cancelled recovery: must create a2 and register key against a2
statusResult={success:true,status:'CANCELLED'}; pending={activationId:requestResult.activationId,deviceId:'d1',activationStatusSecret:'s'};
const reqBeforeCancel=requestCalls;
requestResult={success:true,activationId:'a2'}; registerResult={success:true};
assert.equal(await svc.ensurePendingDeviceActivationRequest(true),true,'cancelled recovery');
assert.equal(requestCalls,reqBeforeCancel+1,'new requestActivation call required');
assert.equal(pending.activationId,'a2','new activationId required');
assert.equal(lastRegisterActivationId,'a2','key registered against new activationId');
assert.equal(svc.getLastRegistrationDiagnostic(),'','diagnostic cleared');
assert.equal(svc.getRegistrationState().attempts,0,'backoff cleared');
// temporary failure must not create new request
statusResult={success:false,code:'NETWORK'};
const reqBeforeTemp=requestCalls;
assert.equal(await svc.ensurePendingDeviceActivationRequest(true),false);
assert.equal(requestCalls,reqBeforeTemp,'no new request on temporary failure');
// NOT_FOUND recovery
statusResult={success:false,code:'ACTIVATION_NOT_FOUND'};
requestResult={success:true,activationId:'a3'}; registerResult={success:true};
assert.equal(await svc.ensurePendingDeviceActivationRequest(true),true,'not-found recovery');
assert.equal(pending.activationId,'a3'); assert.equal(lastRegisterActivationId,'a3');
console.log('DEVICE_ACTIVATION_RESILIENCE_REAL=PASS');
