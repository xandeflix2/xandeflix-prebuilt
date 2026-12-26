import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type {CatalogItemViewModel} from '../../catalog/catalog-view-model.ts';
import {installExpandedCards,eligibleExpansionRail,type CardSelection} from '../expanded-card-controller.ts';
import {cardPreviewSession} from '../card-preview-session.ts';
import {openCardPreview} from '../card-preview-media.ts';
import {fireTvMediaBudget} from '../firetv-media-budget.ts';
import {heroArtworkIdentity} from '../../artwork/hero-artwork.service.ts';
import {displayArtworkUri} from '../../artwork/artwork-uri.ts';
import {tmdbMetadataService} from '../../artwork/tmdb-metadata.service.ts';
import {resolveMoviePresentation,resolveSeriesPresentation,selectPreviewTrailer} from '../../artwork/series-presentation.service.ts';
import {DetailBackdrop} from './DetailBackdrop.tsx';
import './CardExpansion.css';

const resolvedTrailerCache = new Map<string, string[]>();
const inflightTrailerCache = new Map<string, Promise<string[]>>();
let preconnectedYoutube = false;

function ensureYoutubePreconnect(): void {
  if (preconnectedYoutube || typeof document === 'undefined') return;
  preconnectedYoutube = true;
  for (const href of ['https://www.youtube.com', 'https://i.ytimg.com', 'https://www.google.com']) {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = href;
    document.head?.appendChild(link);
  }
}

function resolveTrailerKeysFast(item: CatalogItemViewModel): Promise<string[]> {
  const cacheKey = `${item.kind}:${item.id}:${item.externalIds?.tmdbId || ''}`;
  if (resolvedTrailerCache.has(cacheKey)) {
    return Promise.resolve(resolvedTrailerCache.get(cacheKey) ?? []);
  }
  const existing = inflightTrailerCache.get(cacheKey);
  if (existing) return existing;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve([]);
  const identity = heroArtworkIdentity(item);
  const job = (async () => {
    try {
      const matched = await tmdbMetadataService.resolve(identity, 'high');
      if (!matched) return [];
      const presentation = await (identity.kind === 'movie'
        ? resolveMoviePresentation(identity)
        : resolveSeriesPresentation(identity));
      if (presentation?.tmdbId !== matched.tmdbId) return [];
      const primary = selectPreviewTrailer(presentation)?.key;
      const ordered = [primary, ...(presentation.trailers || []).map(t => t.key)]
        .filter((k): k is string => Boolean(k));
      const keys = [...new Set(ordered)].slice(0, 3);
      resolvedTrailerCache.set(cacheKey, keys);
      if (resolvedTrailerCache.size > 120) {
        resolvedTrailerCache.delete(resolvedTrailerCache.keys().next().value!);
      }
      return keys;
    } catch {
      return [];
    } finally {
      inflightTrailerCache.delete(cacheKey);
    }
  })();
  inflightTrailerCache.set(cacheKey, job);
  return job;
}

function preloadHorizontalBackdrop(item:CatalogItemViewModel):void {
  if(!fireTvMediaBudget.canPreloadBackdrop())return;
  const fireTvPolicy=fireTvMediaBudget.getCardExpansionPolicy();
  ensureYoutubePreconnect();
  const warm=(rawUri?:string)=>{
    const uri=displayArtworkUri(rawUri,'backdrop',false,fireTvPolicy.fireTvActive);
    if(!uri||typeof Image==='undefined')return;
    const img=new Image();img.decoding='async';img.src=uri;
    if(typeof img.decode==='function')void img.decode().catch(()=>{});
  };
  if(item.backdropUri)warm(item.backdropUri);
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
  const identity=heroArtworkIdentity(item);
  void tmdbMetadataService.resolve(identity,'high').then(matched=>{
    if(matched?.backdropUri&&fireTvMediaBudget.canPreloadBackdrop())warm(matched.backdropUri);
  }).catch(()=>{});
  // Resolve the trailer key while the card dwells so playback starts immediately upon expansion.
  void resolveTrailerKeysFast(item);
}

export function CardExpansionHost({view}:{view:string}):React.ReactElement|null{
  const [selection,setSelection]=useState<CardSelection|null>(null);
  useEffect(()=>installExpandedCards(['home','movies','series'].includes(view),setSelection,preloadHorizontalBackdrop),[view]);
  // Keep the portal container and component identity while moving to another card.
  const [surface]=useState(()=>{const node=document.createElement('div');node.className='card-expansion-host';return node;});
  useLayoutEffect(()=>{const parent=selection?.element.querySelector('.media-card-poster-wrapper');if(parent)parent.append(surface);else surface.remove();return()=>surface.remove();},[selection,surface]);
  return selection?createPortal(<ExpandedCard selection={selection}/>,surface):null;
}

function ExpandedCard({selection}:{selection:CardSelection}):React.ReactElement{
  const {item,element}=selection,root=useRef<HTMLDivElement>(null);
  const [playing,setPlaying]=useState(false);
  const identity=useMemo(()=>heroArtworkIdentity(item),[item]);
  useEffect(()=>{
    setPlaying(false);
    if(!root.current)return;
    const ownerId=`expanded-card:${selection.identity}`;
    const policy=fireTvMediaBudget.getCardExpansionPolicy();
    const current=()=>Boolean(element.isConnected&&eligibleExpansionRail(element))&&document.activeElement===element&&element.dataset.cardPreviewIdentity===selection.identity;
    let portal:HTMLDivElement|null=null;
    let portalObserver:ResizeObserver|null=null;
    let portalRaf=0;
    const syncPortal=()=>{
      if(!portal||!root.current)return false;
      const r=root.current.getBoundingClientRect();
      if(r.width<140||r.height<120)return false;
      // Keep the fixed video portal strictly inside .media-card:focus::after's 2px frame (top/left/right).
      const inset=2;
      const left=Math.ceil(r.left)+inset;
      const top=Math.ceil(r.top)+inset;
      const right=Math.floor(r.right)-inset;
      const bottom=Math.ceil(r.bottom);
      portal.style.left=`${left}px`;
      portal.style.top=`${top}px`;
      portal.style.width=`${Math.max(120,right-left)}px`;
      portal.style.height=`${Math.max(100,bottom-top)}px`;
      return true;
    };
    const schedulePortalSync=()=>{
      if(!portal||portalRaf)return;
      portalRaf=requestAnimationFrame(()=>{portalRaf=0;syncPortal();});
    };
    const cleanupPortal=()=>{
      if(portalRaf){cancelAnimationFrame(portalRaf);portalRaf=0;}
      portalObserver?.disconnect();portalObserver=null;
      window.removeEventListener('scroll',schedulePortalSync,true);
      window.removeEventListener('resize',schedulePortalSync);
      portal?.remove();portal=null;
    };
    const stop=cardPreviewSession.schedule(async signal=>{
      if(signal.aborted||!current()||navigator.onLine===false)return null;
      const keys=await resolveTrailerKeysFast(item);
      if(signal.aborted||!current()||!keys.length)return null;
      return keys;
    },async(keys,signal)=>{
      if(!root.current||!current()||signal.aborted)return null;
      // On Fire TV WebView (AWV), hardware video SurfaceViews ignore ancestor scrollLeft of
      // .media-rail-track, pushing videos off-screen on scrolled cards. Mount the iframe host
      // in a viewport-fixed portal directly under document.body (zero scrolled ancestors).
      let hostEl:HTMLElement=root.current;
      if(policy.fireTvActive&&typeof document!=='undefined'&&document.body){
        cleanupPortal();
        portal=document.createElement('div');
        portal.className='card-preview-fixed-portal';
        portal.setAttribute('aria-hidden','true');
        if(!syncPortal()){cleanupPortal();return null;}
        document.body.append(portal);
        if(typeof ResizeObserver!=='undefined'){
          portalObserver=new ResizeObserver(schedulePortalSync);
          portalObserver.observe(root.current);
        }
        window.addEventListener('scroll',schedulePortalSync,{capture:true,passive:true});
        window.addEventListener('resize',schedulePortalSync);
        hostEl=portal;
      }
      const onPlayChange=(isPlaying:boolean)=>{
        setPlaying(isPlaying);
        if(portal){
          if(isPlaying)portal.dataset.cardPreviewPlaying='true';
          else delete portal.dataset.cardPreviewPlaying;
        }
      };
      for(const videoId of keys){
        if(!root.current||!current()||signal.aborted){cleanupPortal();return null;}
        if(portal&&!syncPortal()){cleanupPortal();return null;}
        const handle=await openCardPreview(hostEl,videoId,signal,onPlayChange);
        if(handle){
          return {stop:async()=>{try{await handle.stop();}finally{cleanupPortal();}}};
        }
      }
      cleanupPortal();
      return null;
    },{startupMs:25000,delayMs:policy.fireTvActive?policy.previewDelayMs:0,ownerId,kind:'card-expanded'});
    return()=>{stop();cleanupPortal();fireTvMediaBudget.releaseOwner(ownerId);};
  },[identity,element,selection.identity]);
  return <div ref={root} className="card-expansion" aria-hidden="true" data-card-preview-playing={playing||undefined}>
    <DetailBackdrop title={item.title} identity={identity} backdrop={item.backdropUri} poster={item.posterUri} className="card-expansion-image" preview/>
    {!playing&&<div className="card-expansion-copy"><strong>{item.title}</strong>
      <span>{[item.yearFormatted,...item.genreLabels.filter(value=>!/^geral$/i.test(value.trim())).slice(0,2)].filter(Boolean).join(' · ')}</span>
      {item.overviewSnippet&&<p>{item.overviewSnippet}</p>}
    </div>}
  </div>;
}
