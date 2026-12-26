type Direction='ArrowUp'|'ArrowDown'|'ArrowLeft'|'ArrowRight';
const remembered=new WeakMap<Element,HTMLElement>();
const rememberedKey=new WeakMap<Element,HTMLElement>();
export function rememberSearchResult(current:HTMLElement):void {
  const page=current.closest('.search-page-container');
  if(!page)return;
  if(current.matches('.search-results-grid .media-card'))remembered.set(page,current);
  else if(current.matches('.search-vk-key'))rememberedKey.set(page,current);
}
function sideMenuTarget(current:HTMLElement):HTMLElement|null {
  const sideShell=current.closest('.app-shell--side-nav');
  if(!sideShell)return null;
  return sideShell.querySelector<HTMLElement>('.tv-side-rail .tv-side-menu-btn')
    || sideShell.querySelector<HTMLElement>('.tv-side-rail .tv-side-home-btn')
    || sideShell.querySelector<HTMLElement>('.header-nav .nav-link.active')
    || sideShell.querySelector<HTMLElement>('.header-nav .focusable-item');
}
function topNavTarget():HTMLElement|null {
  const el=document.querySelector<HTMLElement>('.tv-top-nav .nav-link.active:not([disabled])')
    || document.querySelector<HTMLElement>('.tv-top-nav .nav-link[data-nav-view="home"]:not([disabled])')
    || document.querySelector<HTMLElement>('.tv-top-nav .focusable-item:not([disabled])');
  return el && el.getClientRects().length>0 ? el : null;
}
function virtualKeyAt(keys:HTMLElement[],row:number,col:number):HTMLElement|undefined {
  const rowKeys=keys.filter(k=>Number(k.dataset.vkRow)===row);
  if(!rowKeys.length)return undefined;
  let best=rowKeys[0],bestDist=Math.abs(Number(best.dataset.vkCol)-col);
  for(const k of rowKeys){
    const d=Math.abs(Number(k.dataset.vkCol)-col);
    if(d<bestDist){best=k;bestDist=d;}
  }
  return best;
}
/** Undefined delegates to the existing spatial engine; no query or state mutation. */
export function searchDpadTarget(current:HTMLElement,key:Direction):HTMLElement|null|undefined {
  if(current.closest('.modal-content,.player-overlay'))return undefined;
  const page=current.closest('.search-page-container')||(current.closest('.page-back-row')?document.querySelector('.search-page-container'):null);
  if(!page)return undefined;
  const input=page.querySelector<HTMLInputElement>('.search-input:not([disabled])');
  const vkKeys=Array.from(page.querySelectorAll<HTMLElement>('.search-vk-key:not([disabled])'));
  const vkHistory=Array.from(page.querySelectorAll<HTMLElement>('.search-vk-history-item:not([disabled])'));
  const hasVk=vkKeys.length>0;
  const defaultVkKey=vkKeys.find(k=>k.dataset.vkKey==='a')||vkKeys[0];
  const lastVk=rememberedKey.get(page);
  const vkEntry=lastVk&&vkKeys.includes(lastVk)?lastVk:defaultVkKey;
  const filters=Array.from(page.querySelectorAll<HTMLElement>('.filter-chip:not([disabled])'));
  const selected=filters.find(node=>node.getAttribute('aria-selected')==='true')||filters[0];
  const cards=Array.from(page.querySelectorAll<HTMLElement>('.search-results-grid .media-card:not([disabled])'));
  const last=remembered.get(page),result=last&&cards.includes(last)?last:cards[0];
  if(current.closest('.page-back-row')){
    if(key==='ArrowUp')return topNavTarget()||current;
    return key==='ArrowDown'||key==='ArrowLeft'||key==='ArrowRight'?(hasVk?vkEntry:input)||selected||result||current:current;
  }
  rememberSearchResult(current);

  if(hasVk&&current.matches('.search-vk-key')){
    const row=Number(current.dataset.vkRow);
    const col=Number(current.dataset.vkCol);
    const rowKeys=vkKeys.filter(k=>Number(k.dataset.vkRow)===row);
    const posInRow=rowKeys.indexOf(current);
    if(key==='ArrowLeft'){
      if(posInRow>0)return rowKeys[posInRow-1];
      return sideMenuTarget(current)||current;
    }
    if(key==='ArrowRight'){
      if(posInRow>=0&&posInRow<rowKeys.length-1)return rowKeys[posInRow+1];
      return result||current;
    }
    if(key==='ArrowUp'){
      if(row===0)return selected||current;
      return virtualKeyAt(vkKeys,row-1,col)||current;
    }
    if(key==='ArrowDown'){
      return virtualKeyAt(vkKeys,row+1,col)||vkHistory[0]||current;
    }
    return current;
  }

  if(hasVk&&current.matches('.search-vk-history-item')){
    const idx=vkHistory.indexOf(current);
    if(key==='ArrowUp')return vkHistory[idx-1]||virtualKeyAt(vkKeys,6,0)||vkEntry||current;
    if(key==='ArrowDown')return vkHistory[idx+1]||current;
    if(key==='ArrowLeft')return sideMenuTarget(current)||current;
    if(key==='ArrowRight')return result||current;
    return current;
  }

  if(current===input||current.matches('.search-clear-btn')){
    if(key==='ArrowDown')return selected||result||current;
    if(key==='ArrowUp')return document.querySelector<HTMLElement>('.page-back-row .focusable-item')||topNavTarget()||current;
    return undefined; // Preserve caret and IME horizontal navigation.
  }
  const filter=filters.indexOf(current);
  if(filter>=0){
    if(hasVk){
      if(key==='ArrowUp')return topNavTarget()||current;
      if(key==='ArrowDown')return vkEntry||result||current;
      if(key==='ArrowLeft')return filters[filter-1]||sideMenuTarget(current)||current;
      if(key==='ArrowRight')return filters[filter+1]||result||current;
    }
    if(key==='ArrowUp')return input||topNavTarget()||current;
    if(key==='ArrowDown')return result||input||current;
    return filters[filter+(key==='ArrowRight'?1:-1)]||(key==='ArrowLeft'?input||sideMenuTarget(current):current)||current;
  }
  const index=cards.indexOf(current);
  if(index>=0){
    const grid=current.closest('.search-results-grid');
    const columns=grid?Math.max(1,getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length):1;
    if(hasVk&&key==='ArrowLeft'&&index%columns===0)return vkEntry||selected||current;
    if(key==='ArrowUp'&&index<columns){
      return selected||(!hasVk?input:null)||topNavTarget()||current;
    }
  }
  return undefined;
}
