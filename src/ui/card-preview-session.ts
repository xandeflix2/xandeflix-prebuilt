import { fireTvMediaBudget, type FireTvPreviewKind, type FireTvPreviewLease } from './firetv-media-budget.ts';
export interface PreviewHandle { stop(): void | Promise<void> }
interface Clock { set(callback:()=>void, ms:number):unknown; clear(timer:unknown):void }
const clock:Clock={set:(fn,ms)=>setTimeout(fn,ms),clear:timer=>clearTimeout(timer as ReturnType<typeof setTimeout>)};
/** One lease for the application. Public trailer only; no source playback/session API. */
export class CardPreviewSession {
  private current?:{abort:AbortController;timer?:unknown;startup?:unknown;lifetime?:unknown;handle?:PreviewHandle;budgetLease?:FireTvPreviewLease|null;ownerId?:string};
  private queue:Promise<void>=Promise.resolve();
  private enabled=true;
  private time:Clock;
  constructor(time:Clock=clock){this.time=time;}
  setEnabled(enabled:boolean){this.enabled=enabled;if(!enabled)this.cancel();}
  cancel=()=>{
    const lease=this.current;if(!lease)return;this.current=undefined;
    if(lease.timer!==undefined)this.time.clear(lease.timer);
    if(lease.startup!==undefined)this.time.clear(lease.startup);
    if(lease.lifetime!==undefined)this.time.clear(lease.lifetime);
    lease.abort.abort();
    lease.budgetLease?.release();
    try{const closing=lease.handle?.stop();if(closing)this.queue=this.queue.then(()=>closing).then(()=>{},()=>{});}catch{/* Optional preview cleanup. */}
  };
  schedule<T>(resolve:(signal:AbortSignal)=>Promise<T|null>,open:(value:T,signal:AbortSignal)=>Promise<PreviewHandle|null>,options:{startupMs?:number;delayMs?:number;ownerId?:string;kind?:FireTvPreviewKind}={}):()=>void {
    this.cancel();if(!this.enabled)return()=>{};
    const ownerId=options.ownerId||'card-preview';
    const kind=options.kind||'card-expanded';
    const policy=fireTvMediaBudget.getCardExpansionPolicy();
    const rapidRemainingMs=policy.fireTvActive?fireTvMediaBudget.remainingRapidNavigationMs():0;
    if(policy.fireTvActive&&!rapidRemainingMs&&!fireTvMediaBudget.canStartPreview(ownerId))return()=>{};
    const lease={abort:new AbortController(),ownerId} as NonNullable<CardPreviewSession['current']>;this.current=lease;
    const active=()=>this.current===lease&&!lease.abort.signal.aborted&&this.enabled&&(!policy.fireTvActive||fireTvMediaBudget.canStartPreview(ownerId));
    const baseDelay=Number.isFinite(options.delayMs)?Math.max(0,Math.min(3000,options.delayMs!)):(policy.fireTvActive?policy.previewDelayMs:3000);
    const effectiveDelay=rapidRemainingMs>0?Math.min(3000,Math.max(baseDelay,rapidRemainingMs+30)):baseDelay;
    const effectiveLifetime=policy.fireTvActive?policy.previewLifetimeMs:45000;
    lease.timer=this.time.set(()=>{
      lease.timer=undefined;
      if(!active()){this.cancel();return;}
      const startupMs=Number.isFinite(options.startupMs)?Math.min(30000,Math.max(8000,options.startupMs!)):8000;
      lease.startup=this.time.set(()=>{if(active())this.cancel();},startupMs);
      void Promise.resolve().then(()=>active()?resolve(lease.abort.signal):null).then(value=>{
        if(!active())return;
        if(value===null){this.time.clear(lease.startup);lease.startup=undefined;return;}
        this.queue=this.queue.then(async()=>{
          if(!active())return;
          if(policy.fireTvActive){
            const budgetLease=fireTvMediaBudget.acquirePreviewLease(ownerId,kind,()=>this.cancel());
            if(!budgetLease){this.cancel();return;}
            lease.budgetLease=budgetLease;
          }
          const handle=await open(value,lease.abort.signal);
          if(!active()){await handle?.stop();lease.budgetLease?.release();return;}
          if(lease.startup!==undefined)this.time.clear(lease.startup);lease.startup=undefined;
          if(handle){lease.handle=handle;lease.lifetime=this.time.set(()=>{if(active())this.cancel();},effectiveLifetime);}
        }).catch(()=>{});
      },()=>{if(active())this.cancel();});
    },effectiveDelay);
    return()=>{if(this.current===lease)this.cancel();};
  }
}
export const cardPreviewSession=new CardPreviewSession();
