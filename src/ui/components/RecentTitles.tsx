import React,{useEffect,useState,useRef} from 'react';
import type {CatalogReadModel} from '../../catalog/catalog-read-model.ts';
import type {CatalogItemViewModel} from '../../catalog/catalog-view-model.ts';
import {movieToViewModel,seriesToViewModel} from '../../catalog/catalog-selectors.ts';
import {watchHistory,resumeRecentWatch,watchFingerprint,type RecentWatch} from '../../playback/watch-history.ts';
import {defaultPlaybackService} from '../../playback/playback.service.ts';
import {MediaRail} from './MediaRail.tsx';
import {CatalogGrid} from './CatalogGrid.tsx';
import {getClientBootstrapService} from '../../bootstrap/client.ts';
import {resolveRecentTitleBindings} from '../recent-title-resolution.ts';
import {isAdultCatalogItem} from '../../playback/content-adult-policy.ts';
import {usePhoneLayout} from '../hooks/usePhoneLayout.ts';
import {useParentalControl} from '../hooks/useParentalControl.ts';
import {canShowParentalItem} from '../../parental/parental-content.ts';
import {
  buildEpisodeLabelCacheScope,
  loadScopedEpisodeLabels,
  saveScopedEpisodeLabels,
  type EpisodeLabelEntry,
} from '../recent-episode-label-cache.ts';

function parseSeasonEpisode(entry:RecentWatch,readModel:CatalogReadModel,loadedEpisodes?:readonly {id:string;seasonId:string;episodeNumber:number}[]):{season:number;episode:number}|undefined{
  if(entry.kind!=='series' || !entry.episodeId)return undefined;
  const ep=readModel.episodesById.get(entry.episodeId) || loadedEpisodes?.find(e=>e.id===entry.episodeId);
  if(ep){
    const seasonObj=readModel.seasonsById.get(ep.seasonId);
    const season=seasonObj?.seasonNumber && seasonObj.seasonNumber>0?seasonObj.seasonNumber:1;
    const episode=ep.episodeNumber>0?ep.episodeNumber:1;
    return {season,episode};
  }
  const m=entry.episodeId.match(/:s(\d+):e(\d+)$/i);
  if(m){
    const season=Number(m[1]),episode=Number(m[2]);
    if(season>0 && episode>0)return {season,episode};
  }
  return undefined;
}

export function RecentTitles({readModel,presentation='rail',onViewAll}:{readModel:CatalogReadModel;presentation?:'rail'|'collection';onViewAll?:()=>void}):React.ReactElement|null{
  const parental=useParentalControl();
  const parentalReady=parental.status==='ready' || parental.status==='unconfigured';
  const cacheScope=buildEpisodeLabelCacheScope(readModel,{
    parentalStatus:parental.status,
    lockRevision:parental.lockRevision,
    contentRevision:parental.contentRevision,
    adultSession:parental.adultSession,
    admin:parental.admin,
  });
  const [records,setRecords]=useState(()=>watchHistory.list());
  const [resolved,setResolved]=useState<CatalogItemViewModel[]>([]);
  const [episodeLabels,setEpisodeLabels]=useState<{scope:string;entries:Record<string,EpisodeLabelEntry>}>(()=>({
    scope:cacheScope,
    entries:parentalReady?loadScopedEpisodeLabels(cacheScope):{},
  }));
  const [status,setStatus]=useState('');const [busy,setBusy]=useState(false);
  const [loadingItemKey,setLoadingItemKey]=useState<string|null>(null);
  const [resolving,setResolving]=useState(records.length>0);
  const isPhone=usePhoneLayout();
  const limit=presentation==='collection'?60:20;
  const resumeEntries=useRef(new Map<string,RecentWatch>());
  const busyRef=useRef(false);
  const mountedRef=useRef(true);
  useEffect(()=>{
    mountedRef.current=true;
    return()=>{mountedRef.current=false;busyRef.current=false;};
  },[]);
  useEffect(()=>{
    setEpisodeLabels({
      scope:cacheScope,
      entries:parentalReady?loadScopedEpisodeLabels(cacheScope):{},
    });
  },[cacheScope,parentalReady]);
  useEffect(()=>watchHistory.subscribe(()=>setRecords(watchHistory.list())),[]);
  useEffect(()=>{void watchHistory.syncNativeProgress();},[]);
  useEffect(()=>{
    let active=true;const controller=new AbortController();
    const hydrateEpisodeLabels=async(entries:Map<string,RecentWatch>)=>{
      if(!parentalReady)return;
      const next:Record<string,EpisodeLabelEntry>={};
      const pending:Array<{seriesId:string;entry:RecentWatch}>=[];
      for(const [k,entry] of entries){
        if(entry.kind!=='series' || !entry.episodeId)continue;
        const seriesId=k.startsWith('series:')?k.slice(7):entry.itemId;
        const parsed=parseSeasonEpisode(entry,readModel);
        if(parsed)next[`series:${seriesId}:${entry.episodeId}`]={...parsed,updatedAt:Date.now()};
        else if(typeof readModel.loadEpisodesForSeries==='function')pending.push({seriesId,entry});
      }
      if(active && !controller.signal.aborted && Object.keys(next).length>0){
        setEpisodeLabels(prev=>{
          const base=prev.scope===cacheScope?prev.entries:{};
          const merged=saveScopedEpisodeLabels(cacheScope,{...base,...next});
          return {scope:cacheScope,entries:merged};
        });
      }
      // Sequential hydration prevents CatalogReadModel LRU eviction across concurrent series loads
      for(const {seriesId,entry} of pending){
        if(!active || controller.signal.aborted)return;
        try{
          const episodes=await readModel.loadEpisodesForSeries(seriesId);
          if(!active || controller.signal.aborted)return;
          const parsed=parseSeasonEpisode(entry,readModel,episodes);
          if(parsed){
            setEpisodeLabels(prev=>{
              const base=prev.scope===cacheScope?prev.entries:{};
              const merged=saveScopedEpisodeLabels(cacheScope,{...base,[`series:${seriesId}:${entry.episodeId}`]:{...parsed,updatedAt:Date.now()}});
              return {scope:cacheScope,entries:merged};
            });
          }
        }catch{/* Best-effort episode label hydration */}
      }
    };
    const view=(r:RecentWatch)=>{
      if(r.kind==='movie'){
        const movie=readModel.moviesById.get(r.itemId);
        if(!movie || isAdultCatalogItem(movie,readModel) || r.fingerprint!==watchFingerprint('movie',movie))return undefined;
        const vm=movieToViewModel(readModel,movie);
        return canShowParentalItem(vm)?vm:undefined;
      }
      const series=readModel.seriesById.get(r.itemId);
      if(!series || isAdultCatalogItem(series,readModel) || r.fingerprint!==watchFingerprint('series',series))return undefined;
      const vm=seriesToViewModel(readModel,series);
      return canShowParentalItem(vm)?vm:undefined;
    };
    setResolving(true);
    const initialMap=new Map(records.slice(0,limit).filter(r=>view(r)).map(r=>[`${r.kind}:${r.itemId}`,r] as [string,RecentWatch]));
    resumeEntries.current=initialMap;
    setResolved(records.slice(0,limit).map(view).filter((v):v is CatalogItemViewModel=>!!v));
    void resolveRecentTitleBindings(records.slice(0,limit),readModel,getClientBootstrapService().getStorage(),controller.signal)
      .then(bindings=>{if(!active || controller.signal.aborted)return;
        const allowedBindings=bindings.filter(binding=>{
          const vm=binding.record.kind==='movie'
            ? movieToViewModel(readModel,binding.item as Parameters<typeof movieToViewModel>[1])
            : seriesToViewModel(readModel,binding.item as Parameters<typeof seriesToViewModel>[1]);
          return !isAdultCatalogItem(binding.item,readModel) && canShowParentalItem(vm);
        });
        const boundMap=new Map(allowedBindings.map(binding=>[`${binding.record.kind}:${binding.item.id}`,binding.record] as [string,RecentWatch]));
        resumeEntries.current=boundMap;
        setResolved(allowedBindings.map(binding=>binding.record.kind==='movie'?movieToViewModel(readModel,binding.item as Parameters<typeof movieToViewModel>[1]):seriesToViewModel(readModel,binding.item as Parameters<typeof seriesToViewModel>[1])));
        void hydrateEpisodeLabels(boundMap);
      }).catch(()=>{
        if(active && !controller.signal.aborted)void hydrateEpisodeLabels(initialMap);
      }).finally(()=>{if(active)setResolving(false);});
    return()=>{active=false;controller.abort();};
  },[readModel,records,limit,cacheScope,parentalReady]);
  const activeEpisodeEntries=parentalReady && episodeLabels.scope===cacheScope?episodeLabels.entries:{};
  const getItemSubtitle=(item:CatalogItemViewModel):string|undefined=>{
    if(item.kind!=='series' || !parentalReady)return undefined;
    const entry=resumeEntries.current.get(`series:${item.id}`);
    if(!entry?.episodeId)return undefined;
    const info=activeEpisodeEntries[`series:${item.id}:${entry.episodeId}`] || parseSeasonEpisode(entry,readModel);
    if(!info)return undefined;
    return isPhone?`Temp. ${info.season} · Ep. ${info.episode}`:`Temporada ${info.season} · Episódio ${info.episode}`;
  };
  const resume=async(item:CatalogItemViewModel)=>{
    const itemKey=`${item.kind}:${item.id}`;
    if(busyRef.current || busy)return;
    const entry=resumeEntries.current.get(itemKey);if(!entry)return;
    busyRef.current=true;
    setBusy(true);setLoadingItemKey(itemKey);setStatus('');
    try{
      const result=await resumeRecentWatch(entry,readModel,defaultPlaybackService);
      if(mountedRef.current){
        setStatus(result.success?'':result.errorMessage||'Não foi possível retomar este conteúdo.');
      }
    }catch{
      if(mountedRef.current)setStatus('Não foi possível retomar este conteúdo na fonte atual.');
    }finally{
      busyRef.current=false;
      if(mountedRef.current){
        setBusy(false);setLoadingItemKey(null);
      }
    }
  };
  if(!resolved.length && presentation==='rail')return null;
  return <section className="recent-titles" aria-label="Continuar Assistindo" aria-busy={busy}>
    {presentation==='collection'
      ? <CatalogGrid items={resolved} onItemClick={item=>{void resume(item);}} autoLoadMore
          getItemKey={item=>`${item.kind}:${item.id}`}
          emptyMessage={resolving?'Carregando títulos recentes…':'Nenhum título recente disponível no catálogo atual.'}/>
      : <MediaRail enlargedDpad={isPhone} horizontal={!isPhone} id="rail-recent-watched" title="Continuar Assistindo" items={resolved} preserveOrder getItemKey={item=>`${item.kind}:${item.id}`} getItemSubtitle={getItemSubtitle} loadingItemKey={loadingItemKey} onItemClick={item=>{void resume(item);}} onViewAll={onViewAll}/>}
    {status && <p role="status" aria-live="polite">{status}</p>}
  </section>;
}
