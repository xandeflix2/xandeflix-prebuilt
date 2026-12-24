import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type {CatalogItemViewModel} from '../../catalog/catalog-view-model.ts';
import {installExpandedCards,eligibleExpansionRail,type CardSelection} from '../expanded-card-controller.ts';
import {cardPreviewSession} from '../card-preview-session.ts';
import {openCardPreview} from '../card-preview-media.ts';
import {heroArtworkIdentity} from '../../artwork/hero-artwork.service.ts';
import {displayArtworkUri} from '../../artwork/artwork-uri.ts';
import {tmdbMetadataService} from '../../artwork/tmdb-metadata.service.ts';
import {resolveMoviePresentation,resolveSeriesPresentation,selectPreviewTrailer} from '../../artwork/series-presentation.service.ts';
import {DetailBackdrop} from './DetailBackdrop.tsx';
import './CardExpansion.css';

const resolvedTrailerCache = new Map<string, string | null>();
const inflightTrailerCache = new Map<string, Promise<string | null>>();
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

function resolveTrailerKeyFast(item: CatalogItemViewModel): Promise<string | null> {
  const cacheKey = `${item.kind}:${item.id}:${item.externalIds?.tmdbId || ''}`;
  if (resolvedTrailerCache.has(cacheKey)) {
    return Promise.resolve(resolvedTrailerCache.get(cacheKey) ?? null);
  }
  const existing = inflightTrailerCache.get(cacheKey);
  if (existing) return existing;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve(null);
  const identity = heroArtworkIdentity(item);
  const job = (async () => {
    try {
      const matched = await tmdbMetadataService.resolve(identity, 'high');
      if (!matched) return null;
      const presentation = await (identity.kind === 'movie'
        ? resolveMoviePresentation(identity)
        : resolveSeriesPresentation(identity));
      const key = presentation?.tmdbId === matched.tmdbId ? (selectPreviewTrailer(presentation)?.key || null) : null;
      resolvedTrailerCache.set(cacheKey, key);
      if (resolvedTrailerCache.size > 120) {
        resolvedTrailerCache.delete(resolvedTrailerCache.keys().next().value!);
      }
      return key;
    } catch {
      return null;
    } finally {
      inflightTrailerCache.delete(cacheKey);
    }
  })();
  inflightTrailerCache.set(cacheKey, job);
  return job;
}

function preloadHorizontalBackdrop(item:CatalogItemViewModel):void {
  ensureYoutubePreconnect();
  const warm=(rawUri?:string)=>{
    const uri=displayArtworkUri(rawUri,'backdrop');
    if(!uri||typeof Image==='undefined')return;
    const img=new Image();img.decoding='async';img.src=uri;
    if(typeof img.decode==='function')void img.decode().catch(()=>{});
  };
  if(item.backdropUri)warm(item.backdropUri);
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
  const identity=heroArtworkIdentity(item);
  void tmdbMetadataService.resolve(identity,'high').then(matched=>{
    if(matched?.backdropUri)warm(matched.backdropUri);
  }).catch(()=>{});
  // Start resolving the trailer videoId immediately on focus (0ms) so ExpandedCard reuses the in-flight promise.
  void resolveTrailerKeyFast(item);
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
    const current=()=>Boolean(element.isConnected&&eligibleExpansionRail(element))&&document.activeElement===element&&element.dataset.cardPreviewIdentity===selection.identity;
    const stop=cardPreviewSession.schedule(async signal=>{
      if(signal.aborted||!current()||navigator.onLine===false)return null;
      const key=await resolveTrailerKeyFast(item);
      if(signal.aborted||!current())return null;
      return key;
    },async(videoId,signal)=>{
      if(!root.current||!current()||signal.aborted)return null;
      return openCardPreview(root.current,videoId,signal,setPlaying);
    },{startupMs:25000,delayMs:0});
    return stop;
  },[identity,element,selection.identity]);
  return <div ref={root} className="card-expansion" aria-hidden="true" data-card-preview-playing={playing||undefined}>
    <DetailBackdrop title={item.title} identity={identity} backdrop={item.backdropUri} poster={item.posterUri} className="card-expansion-image" preview/>
    {!playing&&<div className="card-expansion-copy"><strong>{item.title}</strong>
      <span>{[item.yearFormatted,...item.genreLabels.filter(value=>!/^geral$/i.test(value.trim())).slice(0,2)].filter(Boolean).join(' · ')}</span>
      {item.overviewSnippet&&<p>{item.overviewSnippet}</p>}
    </div>}
  </div>;
}
