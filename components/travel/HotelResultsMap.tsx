'use client';
import {useEffect,useMemo,useRef,useState,type PointerEvent as ReactPointerEvent,type KeyboardEvent} from 'react';
import {MapPin,Plus,Minus,LocateFixed,X,Search,ChevronLeft,ChevronRight} from 'lucide-react';
import type {Map as LibreMap} from 'maplibre-gl';
import {HotelVectorMap} from './HotelVectorMap';
import mapLayout from './HotelMapLayout.module.css';
import {HotelNavigationLink} from './HotelSearchProgress';
import {hotelUxWords} from './hotelUxWords';
import {HotelPhotoCarousel} from './HotelEnginePhotos';
import {HotelStars} from './HotelVisuals';
import {ListingPrice,HotelCardRating,HotelCardOfferNotes} from './HotelListingCard';
import {listingStatusWords} from './hotelListingWords';
import type {ListingRate} from '@/lib/travel/hotelEngineListing';
import {LoaderCircle,Info,ArrowRight} from 'lucide-react';
import {hotelViewKey} from '@/lib/travel/hotelEngineView';
import {advancedHotelWords} from './advancedHotelWords';
import {hotelMapWords} from './hotelMapWords';
import {areaFromView,fitHotelMap,hasHotelCoordinates,hotelMapSearchHref,mapScreenPoint,panMap,zoomMapAt,scaledMapTiles,clamp,MAP_MAX_ZOOM,MAP_MIN_ZOOM,TILE,MAP_VISIBLE_HOTELS,type HotelMapWindow,type HotelMapArea,type MapView,type MapSize} from '@/lib/travel/hotelEngineMap';
import type {TravelLocale} from '@/lib/travel/i18n';

export type HotelMapPoint={id:string;name:string;latitude:number|null;longitude:number|null;price:number|null;reference:boolean;href:string;photo?:string;photos?:string[];address?:string;stars?:number|null;reviewCount?:number|null;amenities?:string[];rating?:number|null;rate?:ListingRate;status?:string;priceNode?:import("react").ReactNode};
type Point=HotelMapPoint&{lat:number;lng:number};
export function HotelResultsMap({points,anchorPoints=[],locale,currency,nights=1,loadingCatalogue=false,catalogueError=false,onRetryCatalogue,loadingRates=false,context,area,pinnedId='',fixture=false,enabled=true,fullscreen=false,highlightedId='',onSelect,onAreaSearch,onViewport}:{points:HotelMapPoint[];anchorPoints?:HotelMapPoint[];locale:TravelLocale;currency:string;nights?:number;loadingCatalogue?:boolean;catalogueError?:boolean;onRetryCatalogue?:()=>void;loadingRates?:boolean;context:string;area?:HotelMapArea;pinnedId?:string;fixture?:boolean;enabled?:boolean;fullscreen?:boolean;highlightedId?:string;onSelect?:(id:string)=>void;onAreaSearch?:(href:string)=>void;onViewport?:(window:HotelMapWindow)=>void}){
 const w=hotelMapWords[locale],ux=hotelUxWords(locale),storage='bosphoras-hotel-map:'+hotelViewKey(context), viewport=useRef<HTMLDivElement>(null),initial=useRef(false), drag=useRef<{id:number;x:number;y:number;view:MapView}|null>(null),mapRef=useRef<LibreMap|null>(null),pointers=useRef(new Map<number,{x:number;y:number}>()),pinch=useRef<{dist:number;x:number;y:number;view:MapView}|null>(null);
 const [size,setSize]=useState<MapSize>({width:0,height:0}),[view,setView]=useState<MapView|null>(null),[active,setActive]=useState<string[]>([]),[dirty,setDirty]=useState(false),[tileError,setTileError]=useState(false),[tileAttempt,setTileAttempt]=useState(0),[vector,setVector]=useState<'loading'|'ready'|'fallback'>('loading'),[fallbackReason,setFallbackReason]=useState('');
 const located:Point[]=useMemo(()=>points.slice(0,MAP_VISIBLE_HOTELS).flatMap(p=>hasHotelCoordinates(p.latitude,p.longitude)?[{...p,lat:p.latitude!,lng:p.longitude!}]:[]),[points]);
 const fitPoints=anchorPoints.length?anchorPoints.flatMap(p=>hasHotelCoordinates(p.latitude,p.longitude)?[{lat:p.latitude!,lng:p.longitude!}]:[]):located;
 useEffect(()=>{
  const el=viewport.current;if(!el||!enabled)return;
  const measure=()=>{const r=el.getBoundingClientRect();const next={width:Math.floor(r.width),height:Math.floor(r.height)};if(next.width>0&&next.height>0){setSize(next);if(!initial.current){initial.current=true;let restored:any=null;try{restored=JSON.parse(sessionStorage.getItem(storage)||'null');}catch{}const v=restored?.view;const valid=v&&Number.isFinite(v.lat)&&Math.abs(v.lat)<=85.05112878&&Number.isFinite(v.lng)&&Math.abs(v.lng)<=180&&Number.isFinite(v.zoom)&&v.zoom>=MAP_MIN_ZOOM&&v.zoom<=MAP_MAX_ZOOM;setView(valid?v:fitHotelMap(fitPoints,next,area));if(valid){setActive(Array.isArray(restored.active)?restored.active.filter((id:unknown)=>typeof id==='string'):[]);setDirty(restored.dirty===true);}}}};
  measure();const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect();
 // Initial fit is tied to mounting this map, not to every filter update.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[enabled]);
 useEffect(()=>{if(!view)return;const save=()=>{try{sessionStorage.setItem(storage,JSON.stringify({view,active,dirty}));}catch{}};const timer=window.setTimeout(save,160);window.addEventListener('pagehide',save);return()=>{window.clearTimeout(timer);window.removeEventListener('pagehide',save);};},[storage,view,active,dirty]);
 const viewportCallback=useRef(onViewport);viewportCallback.current=onViewport;
 useEffect(()=>{if(!enabled||!view||!size.width)return;const timer=window.setTimeout(()=>viewportCallback.current?.({view,size}),180);return()=>window.clearTimeout(timer);},[enabled,view,size]);
 const drawView=view;
 const currentArea=drawView?areaFromView(drawView,size):null;
 const money=(price:number)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(price);
 const groups=new Map<string,{x:number;y:number;hotels:Point[]}>();
 if(drawView)for(const p of located){const {x,y}=mapScreenPoint(p,drawView,size);if(x<0||x>size.width||y<0||y>size.height)continue;
  const k=Math.floor(x/100)+':'+Math.floor(y/46);const group=groups.get(k);if(group){group.hotels.push(p);}else groups.set(k,{x,y,hotels:[p]});
 }
 const selected=located.filter(p=>active.includes(p.id)).slice(0,1);
 const statusWords=listingStatusWords[locale];
 const loadingLabel=locale==='fr'?'Chargement…':statusWords[1];
 function zoom(delta:number,anchor={x:size.width/2,y:size.height/2}){setDirty(true);if(vector==='ready'&&mapRef.current){mapRef.current.easeTo({zoom:clamp(mapRef.current.getZoom()+delta,MAP_MIN_ZOOM-1,MAP_MAX_ZOOM-1),around:mapRef.current.unproject([anchor.x,anchor.y]),duration:190});}else setView(v=>v?zoomMapAt(v,clamp(v.zoom+delta,MAP_MIN_ZOOM,MAP_MAX_ZOOM),anchor,size):v);}
 function start(e:ReactPointerEvent<HTMLDivElement>){if(vector!=='fallback'||!drawView||e.button!==0||(e.target as HTMLElement).closest('button,a'))return;const rect=e.currentTarget.getBoundingClientRect(),p={x:e.clientX-rect.left,y:e.clientY-rect.top};pointers.current.set(e.pointerId,p);e.currentTarget.setPointerCapture(e.pointerId);const ps=[...pointers.current.values()];if(ps.length===2){pinch.current={dist:Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y),x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2,view:drawView};drag.current=null;}else if(ps.length===1)drag.current={id:e.pointerId,...p,view:drawView};}
 function move(e:ReactPointerEvent<HTMLDivElement>){if(vector!=='fallback'||!pointers.current.has(e.pointerId))return;const rect=e.currentTarget.getBoundingClientRect(),p={x:e.clientX-rect.left,y:e.clientY-rect.top};pointers.current.set(e.pointerId,p);const ps=[...pointers.current.values()],pin=pinch.current;if(ps.length>=2&&pin&&pin.dist>0){const distance=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y),x=(ps[0].x+ps[1].x)/2,y=(ps[0].y+ps[1].y)/2;setDirty(true);setView(panMap(zoomMapAt(pin.view,clamp(pin.view.zoom+Math.log2(Math.max(1,distance)/pin.dist),MAP_MIN_ZOOM,MAP_MAX_ZOOM),pin,size),x-pin.x,y-pin.y));return;}const d=drag.current;if(!d||d.id!==e.pointerId)return;setDirty(true);setView(panMap(d.view,p.x-d.x,p.y-d.y));}
 function end(e:ReactPointerEvent<HTMLDivElement>){pointers.current.delete(e.pointerId);pinch.current=null;drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);const left=[...pointers.current.entries()][0];if(left&&drawView)drag.current={id:left[0],...left[1],view:drawView};}
 function recenter(){const next=fitHotelMap(fitPoints,size,area);setView(next);if(vector==='ready'&&mapRef.current)mapRef.current.jumpTo({center:[next.lng,next.lat],zoom:next.zoom-1});setActive([]);setDirty(false);onSelect?.('');}
 function keyboard(e:KeyboardEvent<HTMLDivElement>){if(e.target!==e.currentTarget)return;const directions:Record<string,[number,number]>={ArrowLeft:[120,0],ArrowRight:[-120,0],ArrowUp:[0,120],ArrowDown:[0,-120]};if(directions[e.key]){e.preventDefault();setDirty(true);const [x,y]=directions[e.key];if(vector==='ready'&&mapRef.current)mapRef.current.panBy([-x,-y]);else setView(v=>v?panMap(v,x,y):v);}else if(e.key==='+'||e.key==='-'){e.preventDefault();zoom(e.key==='+'?1:-1);}}
 useEffect(()=>{if(!enabled||vector==='ready')return;const el=viewport.current;if(!el)return;const wheel=(e:WheelEvent)=>{if((e.target as Element).closest("[data-map-hotel-popover]")||(!fullscreen&&!e.ctrlKey))return;e.preventDefault();const r=el.getBoundingClientRect();zoom(clamp(-e.deltaY/200,-0.55,0.55),{x:e.clientX-r.left,y:e.clientY-r.top});};el.addEventListener('wheel',wheel,{passive:false});return()=>el.removeEventListener('wheel',wheel);},[enabled,vector,fullscreen,size.width,size.height]);
 useEffect(()=>{if(!enabled){setVector('loading');setFallbackReason('');initial.current=false;}},[enabled]);
 const control=mapLayout.mapControl;
 // Public OSM tiles are requested only for the active viewport in this private preview.
 // Browser HTTP caching is used; no proxy, prefetching or periodic requests.
 const template=process.env.NEXT_PUBLIC_HOTEL_MAP_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
 const extraAttribution=process.env.NEXT_PUBLIC_HOTEL_MAP_ATTRIBUTION;
 if(!enabled)return null;
 return <section data-hotel-map data-map-engine={vector} data-map-fallback-reason={fallbackReason||undefined} lang={locale} className={mapLayout.map+(fullscreen?' '+mapLayout.fullMap:'')}>
  <div ref={viewport} dir="ltr" aria-label={w[3]} tabIndex={0} onKeyDown={keyboard} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onDoubleClick={e=>{if(vector!=='ready'&&!(e.target as HTMLElement).closest('button,a')){const r=e.currentTarget.getBoundingClientRect();zoom(1,{x:e.clientX-r.left,y:e.clientY-r.top});}}} style={{touchAction:vector==='fallback'?'none':undefined}} className={mapLayout.stage}>
   {view&&vector!=='fallback'&&<HotelVectorMap initialView={view} mapRef={mapRef} onView={(v,manual)=>{setView(v);if(manual)setDirty(true);}} onReady={()=>setVector('ready')} onFailure={reason=>{setFallbackReason(reason);setVector('fallback');}}/>}
   {vector==='loading'&&<div role="status" className="pointer-events-none absolute inset-0 grid place-items-center"><span className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow">{loadingLabel}</span></div>}
   {vector==='fallback'&&drawView&&size.width>0&&scaledMapTiles(drawView,size).map(t=><img key={t.key+':'+tileAttempt} onError={()=>setTileError(true)} src={template.replace('{z}',String(t.zoom)).replace('{x}',String(t.x)).replace('{y}',String(t.y))} alt="" width={TILE} height={TILE} draggable={false} referrerPolicy="strict-origin-when-cross-origin" className={mapLayout.rasterTile} style={{left:t.left,top:t.top,width:t.length+0.3,height:t.length+0.3}}/>)}
   {!fixture&&dirty&&currentArea&&!onViewport?<HotelNavigationLink onNavigate={()=>onAreaSearch?.(hotelMapSearchHref(context,currentArea,w[3]))} locale={locale} href={hotelMapSearchHref(context,currentArea,w[3])} kind="search" className={mapLayout.searchArea}><Search size={17}/>{w[2]}</HotelNavigationLink>:!fixture&&dirty&&!currentArea?<p role="status" className={mapLayout.searchArea}>{w[4]}</p>:null}
   {Array.from(groups.entries()).map(([key,g])=>{const first=g.hotels[0],cluster=g.hotels.length>1,marked=g.hotels.some(p=>p.id===pinnedId),chosen=g.hotels.some(p=>active.includes(p.id)||p.id===highlightedId);const label=cluster?g.hotels.length+' '+w[5]:first.name+' · '+(first.price===null?w[7]:(first.reference?'≈ ':'')+money(first.price));return <button key={key} type="button" title={label} aria-label={label} aria-pressed={chosen} onClick={()=>{if(cluster&&drawView&&drawView.zoom<MAP_MAX_ZOOM){setActive([]);onSelect?.('');zoom(1,{x:g.x,y:g.y});return;}setActive([first.id]);onSelect?.(first.id);}} className={mapLayout.priceMarker} data-active={marked||chosen} style={{left:clamp(g.x,45,Math.max(45,size.width-45)),top:clamp(g.y,22,Math.max(22,size.height-22))}}>{cluster?g.hotels.length:first.price===null?<MapPin size={17} aria-hidden="true"/>:(first.reference?'≈ ':'')+money(first.price)}</button>;})}
   <div className={mapLayout.mapControls}><button type="button" aria-label={w[10]} className={control} disabled={vector==='loading'||!view||view.zoom>=MAP_MAX_ZOOM} onClick={()=>zoom(1)}><Plus size={19}/></button><button type="button" aria-label={w[11]} className={control} disabled={vector==='loading'||!view||view.zoom<=MAP_MIN_ZOOM} onClick={()=>zoom(-1)}><Minus size={19}/></button><button type="button" aria-label={w[9]} className={control} onClick={recenter} disabled={vector==='loading'}><LocateFixed size={18}/></button></div>
   {vector==='fallback'&&<div className="absolute bottom-0 end-0 z-20 max-w-full rounded-tl bg-white/95 px-2 py-1 text-[10px] leading-tight text-[#334155]"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">© OpenStreetMap contributors</a>{extraAttribution?' · '+extraAttribution:''} · <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer" className="underline">{w[12]}</a></div>}
   {!!selected.length&&<div data-map-hotel-popover dir={locale==='ar'?'rtl':'ltr'} className={mapLayout.selectedPanel} onPointerDown={e=>e.stopPropagation()}><button type="button" aria-label={ux.close} onClick={()=>{setActive([]);onSelect?.('');}} className={mapLayout.selectedClose}><X size={19}/></button>
    {selected.map(p=><div key={p.id} className={mapLayout.selectedCard} data-exact-hotel={p.id===pinnedId||undefined}>
     <div className={mapLayout.selectedBody}>
     <div className={mapLayout.selectedMedia}><HotelPhotoCarousel photos={p.photo?[p.photo]:p.photos?.slice(0,1)||[]} name={p.name} locale={locale} eager className={mapLayout.cardPhoto}/><HotelCardRating rating={p.rating} count={p.reviewCount} locale={locale} belowPhoto/></div>
     <div className={mapLayout.selectedInfo}><h3>{p.name}</h3><HotelStars stars={p.stars} locale={locale}/>{p.address&&<p className={mapLayout.address}><MapPin size={13}/><span title={p.address}>{p.address}</span></p>}<HotelCardOfferNotes rate={p.rate} locale={locale} compact/></div>
     <div className={mapLayout.cardPrice}>{p.priceNode??<ListingPrice locale={locale} currency={currency} nights={nights} rate={p.rate} status={p.status} showConditions={false} compact/>}</div>
     </div>
     <HotelNavigationLink locale={locale} kind="hotel" href={p.href} className={mapLayout.hotelLink}>{w[8]}<ArrowRight size={16}/></HotelNavigationLink>
    </div>)}
   </div>}

  </div>
  {vector==='fallback'&&tileError&&<div role="status" className="p-3 text-sm">{ux.mapError} <button type="button" className="min-h-11 font-semibold text-[#BF0D51] underline" onClick={()=>{setTileError(false);setTileAttempt(i=>i+1);}}>{ux.retry}</button></div>}{(catalogueError||(vector!=='loading'&&(loadingCatalogue||loadingRates)))&&<div className={mapLayout.legend}>{catalogueError?<button type="button" onClick={onRetryCatalogue} className={mapLayout.loadStatus}><Info size={14}/>{statusWords[3]} · {ux.retry}</button>:<span role="status" className={mapLayout.loadStatus}><LoaderCircle size={13} className="motion-safe:animate-spin"/>{loadingLabel}</span>}</div>}
 </section>;
}



