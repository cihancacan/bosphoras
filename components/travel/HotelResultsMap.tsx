'use client';
import {useEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type KeyboardEvent} from 'react';
import {MapPin,Plus,Minus,LocateFixed,X} from 'lucide-react';
import {HotelNavigationLink} from './HotelSearchProgress';
import {hotelUxWords} from './hotelUxWords';
import {HotelPhoto} from './HotelEnginePhotos';
import {hotelViewKey} from '@/lib/travel/hotelEngineView';
import {hotelMapWords} from './hotelMapWords';
import {areaFromView,fitHotelMap,hasHotelCoordinates,hotelMapSearchHref,mapScreenPoint,panMap,visibleMapTiles,clamp,MAP_MAX_ZOOM,MAP_MIN_ZOOM,TILE,type HotelMapArea,type MapView,type MapSize} from '@/lib/travel/hotelEngineMap';
import type {TravelLocale} from '@/lib/travel/i18n';

export type HotelMapPoint={id:string;name:string;latitude:number|null;longitude:number|null;price:number|null;reference:boolean;href:string;photo?:string;rating?:number|null;priceNode?:import('react').ReactNode};
type Point=HotelMapPoint&{lat:number;lng:number};
export function HotelResultsMap({points,anchorPoints=[],locale,currency,context,area,pinnedId='',fixture=false,enabled=true,highlightedId='',onSelect,onAreaSearch}:{points:HotelMapPoint[];anchorPoints?:HotelMapPoint[];locale:TravelLocale;currency:string;context:string;area?:HotelMapArea;pinnedId?:string;fixture?:boolean;enabled?:boolean;highlightedId?:string;onSelect?:(id:string)=>void;onAreaSearch?:(href:string)=>void}){
 const w=hotelMapWords[locale],ux=hotelUxWords(locale),storage='bosphoras-hotel-map:'+hotelViewKey(context), viewport=useRef<HTMLDivElement>(null),initial=useRef(false), drag=useRef<{id:number;x:number;y:number;view:MapView}|null>(null);
 const [size,setSize]=useState<MapSize>({width:0,height:0}),[view,setView]=useState<MapView|null>(null),[active,setActive]=useState<string[]>([]),[dirty,setDirty]=useState(false),[tileError,setTileError]=useState(false),[tileAttempt,setTileAttempt]=useState(0);
 const located:Point[]=points.flatMap(p=>hasHotelCoordinates(p.latitude,p.longitude)?[{...p,lat:p.latitude!,lng:p.longitude!}]:[]);
 const fitPoints=located.length?located:anchorPoints.flatMap(p=>hasHotelCoordinates(p.latitude,p.longitude)?[{lat:p.latitude!,lng:p.longitude!}]:[]);
 useEffect(()=>{
  const el=viewport.current;if(!el||!enabled)return;
  const measure=()=>{const r=el.getBoundingClientRect();const next={width:Math.floor(r.width),height:Math.floor(r.height)};if(next.width>0&&next.height>0){setSize(next);if(!initial.current){initial.current=true;let restored:any=null;try{restored=JSON.parse(sessionStorage.getItem(storage)||'null');}catch{}const v=restored?.view;const valid=v&&Number.isFinite(v.lat)&&Math.abs(v.lat)<=85.05112878&&Number.isFinite(v.lng)&&Math.abs(v.lng)<=180&&Number.isInteger(v.zoom)&&v.zoom>=MAP_MIN_ZOOM&&v.zoom<=MAP_MAX_ZOOM;setView(valid?v:fitHotelMap(fitPoints,next,area));if(valid){setActive(Array.isArray(restored.active)?restored.active.filter((id:unknown)=>typeof id==='string').slice(0,41):[]);setDirty(restored.dirty===true);}}}};
  measure();const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect();
 // Initial fit is tied to mounting this map, not to every filter update.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[enabled]);
 useEffect(()=>{if(view)try{sessionStorage.setItem(storage,JSON.stringify({view,active,dirty}));}catch{}},[storage,view,active,dirty]);
 const currentArea=view?areaFromView(view,size):null;
 const money=(price:number)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(price);
 const groups=new Map<string,{x:number;y:number;hotels:Point[]}>();
 if(view)for(const p of located){const {x,y}=mapScreenPoint(p,view,size);if(x<0||x>size.width||y<0||y>size.height)continue;
  const k=Math.floor(x/100)+':'+Math.floor(y/46);const group=groups.get(k);if(group){group.hotels.push(p);}else groups.set(k,{x,y,hotels:[p]});
 }
 const selected=located.filter(p=>active.includes(p.id));
 function zoom(delta:number){setDirty(true);setView(v=>v?{...v,zoom:clamp(v.zoom+delta,MAP_MIN_ZOOM,MAP_MAX_ZOOM)}:v);}
 function start(e:ReactPointerEvent<HTMLDivElement>){if(!view||e.button!==0||(e.target as HTMLElement).closest('button,a'))return;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,view};e.currentTarget.setPointerCapture(e.pointerId);}
 function move(e:ReactPointerEvent<HTMLDivElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;setDirty(true);setView(panMap(d.view,e.clientX-d.x,e.clientY-d.y));}
 function end(e:ReactPointerEvent<HTMLDivElement>){if(drag.current?.id!==e.pointerId)return;drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}
 function keyboard(e:KeyboardEvent<HTMLDivElement>){if(e.target!==e.currentTarget)return;const directions:Record<string,[number,number]>={ArrowLeft:[120,0],ArrowRight:[-120,0],ArrowUp:[0,120],ArrowDown:[0,-120]};if(directions[e.key]){e.preventDefault();setDirty(true);const [x,y]=directions[e.key];setView(v=>v?panMap(v,x,y):v);}else if(e.key==='+'||e.key==='-'){e.preventDefault();zoom(e.key==='+'?1:-1);}}
 const control='grid h-11 w-11 place-items-center rounded-lg border border-[#dce6e9] bg-white text-[#183341] shadow hover:bg-[#f5f7f8] disabled:opacity-40';
 // Public OSM tiles are requested only for the active viewport in this private preview.
 // Browser HTTP caching is used; no proxy, prefetching or periodic requests.
 const template=process.env.NEXT_PUBLIC_HOTEL_MAP_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
 const extraAttribution=process.env.NEXT_PUBLIC_HOTEL_MAP_ATTRIBUTION;
 if(!enabled)return null;
 return <section data-hotel-map lang={locale} className="min-w-0 overflow-hidden rounded-xl border border-[#dce6e9] bg-white">
  <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4"><p className="text-sm font-semibold">{located.length} / {points.length} · {w[5]}</p>{!fixture&&dirty&&currentArea?<HotelNavigationLink onNavigate={()=>onAreaSearch?.(hotelMapSearchHref(context,currentArea,w[3]))} locale={locale} href={hotelMapSearchHref(context,currentArea,w[3])} kind="search" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#BF0D51] px-4 py-2 text-center text-sm font-semibold text-white">{w[2]} · {new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(currentArea.radius/1000)} km</HotelNavigationLink>:!fixture&&dirty?<p role="status" className="text-xs font-medium text-[#576b77]">{w[4]}</p>:area?<p className="text-xs text-[#576b77]">{new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(area.radius/1000)} km</p>:null}</div>
  <div ref={viewport} dir="ltr" aria-label={w[3]} tabIndex={0} onKeyDown={keyboard} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={()=>{drag.current=null;}} style={{touchAction:'none'}} className="relative h-[430px] w-full cursor-grab select-none overflow-hidden bg-[#dce6e9] active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#BF0D51] sm:h-[500px]">
   {view&&size.width>0&&visibleMapTiles(view,size).map(t=><img key={t.key+':'+tileAttempt} onError={()=>setTileError(true)} src={template.replace('{z}',String(view.zoom)).replace('{x}',String(t.x)).replace('{y}',String(t.y))} alt="" width={TILE} height={TILE} draggable={false} referrerPolicy="strict-origin-when-cross-origin" className="pointer-events-none absolute max-w-none" style={{left:t.left,top:t.top,width:TILE,height:TILE}}/>)}
   {Array.from(groups.entries()).map(([key,g])=>{const first=g.hotels[0],cluster=g.hotels.length>1,marked=g.hotels.some(p=>p.id===pinnedId),chosen=g.hotels.some(p=>active.includes(p.id)||p.id===highlightedId);const label=cluster?g.hotels.length+' '+w[5]:first.name+' · '+(first.price===null?w[7]:(first.reference?'≈ ':'')+money(first.price));return <button key={key} type="button" title={label} aria-label={label} aria-pressed={chosen} onClick={()=>{setActive(g.hotels.map(p=>p.id));onSelect?.(first.id);}} className={'absolute z-10 flex min-h-11 -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-bold shadow-md focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-[#BF0D51] '+(marked||chosen?'border-white bg-[#BF0D51] text-white':'border-[#dce6e9] bg-white text-[#183341] hover:border-[#BF0D51]')} style={{left:clamp(g.x,45,Math.max(45,size.width-45)),top:clamp(g.y,22,Math.max(22,size.height-22))}}>{cluster?g.hotels.length:first.price===null?<MapPin size={17} aria-hidden="true"/>:(first.reference?'≈ ':'')+money(first.price)}</button>;})}
   <div className="absolute end-2 top-2 z-20 grid gap-1"><button type="button" aria-label={w[10]} className={control} disabled={!view||view.zoom>=MAP_MAX_ZOOM} onClick={()=>zoom(1)}><Plus size={19}/></button><button type="button" aria-label={w[11]} className={control} disabled={!view||view.zoom<=MAP_MIN_ZOOM} onClick={()=>zoom(-1)}><Minus size={19}/></button><button type="button" aria-label={w[9]} className={control} onClick={()=>{setView(fitHotelMap(fitPoints,size,area));setActive([]);setDirty(false);onSelect?.('');}}><LocateFixed size={18}/></button></div>
   <div className="absolute bottom-0 end-0 z-20 max-w-full rounded-tl bg-white/95 px-2 py-1 text-[10px] leading-tight text-[#334155]"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">© OpenStreetMap contributors</a>{extraAttribution?' · '+extraAttribution:''} · <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer" className="underline">{w[12]}</a></div>
  </div>
  {!!selected.length&&<div className="border-t border-[#dce6e9] p-3"><div className="flex justify-end"><button type="button" aria-label={ux.close} onClick={()=>{setActive([]);onSelect?.('');}} className="grid h-10 w-10 place-items-center rounded-lg hover:bg-[#f5f7f8]"><X size={20}/></button></div><div className="max-h-52 space-y-2 overflow-auto">{selected.map(p=><div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#dce6e9] p-3"><div className="flex min-w-0 flex-1 items-start gap-3"><HotelPhoto src={p.photo} alt={p.name} locale={locale} eager className="aspect-[4/3] w-24 shrink-0 rounded-lg"/><div className="min-w-0 [overflow-wrap:anywhere]"><p className="font-semibold">{p.name}</p>{p.rating!=null&&<span className="rounded bg-[#183341] px-1.5 py-0.5 text-xs font-semibold text-white">{new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(p.rating)}</span>}{p.priceNode??<p className="text-sm text-[#576b77]">{p.price===null?w[7]:(p.reference?'≈ ':'')+money(p.price)}</p>}</div></div><HotelNavigationLink locale={locale} kind="hotel" href={p.href} className="inline-flex min-h-11 items-center rounded-lg border border-[#BF0D51] px-3 text-sm font-semibold text-[#BF0D51]">{w[8]}</HotelNavigationLink></div>)}</div></div>}
  {tileError&&<div role="status" className="p-3 text-sm">{ux.mapError} <button type="button" className="min-h-11 font-semibold text-[#BF0D51] underline" onClick={()=>{setTileError(false);setTileAttempt(i=>i+1);}}>{ux.retry}</button></div>}<p className="px-3 py-2 text-xs text-[#576b77]">{w[6]}</p>
 </section>;
}

