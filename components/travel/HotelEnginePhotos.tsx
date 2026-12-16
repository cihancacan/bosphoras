'use client';
import {useRef,useState} from 'react';
import {advancedHotelWords} from './advancedHotelWords';
import type {TravelLocale} from '@/lib/travel/i18n';
import {ChevronLeft,ChevronRight,ImageOff} from 'lucide-react';
export function HotelPhoto({src,alt,className,eager=false}:{src?:string;alt:string;className:string;eager?:boolean}){
 const [failed,setFailed]=useState(false),[loaded,setLoaded]=useState(false);
 return <div className={'relative overflow-hidden bg-[#eef2f3] '+className}>{src&&!failed?<><div aria-hidden="true" className={'absolute inset-0 bg-[#e3eaed] '+(loaded?'hidden':'animate-pulse')}/><img src={src} alt={alt} loading={eager?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)} className="absolute inset-0 h-full w-full object-cover"/></>:<div className="absolute inset-0 grid place-items-center text-[#91a2aa]" aria-hidden="true"><ImageOff size={24}/></div>}</div>;
}
export function HotelGallery({photos,name,locale='en'}:{photos:string[];name:string;locale?:TravelLocale}){
 const [index,setIndex]=useState(0);const touch=useRef<{x:number;y:number}|null>(null);const w=advancedHotelWords[locale];
 function step(n:number){if(photos.length>1)setIndex(i=>(i+photos.length+n)%photos.length);}
 return <div className={photos.length>1?"grid gap-2 sm:grid-cols-[2fr_1fr]":"grid gap-2"}><div className="relative min-w-0" style={{touchAction:"pan-y"}} onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{const t=touch.current;touch.current=null;if(!t)return;const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);}}><HotelPhoto key={photos[index]||'empty'} src={photos[index]} alt={name} eager className="aspect-[16/9] max-h-[360px] w-full rounded-xl"/>
 {photos.length>1&&<div className="absolute inset-x-3 bottom-3 flex items-center justify-between"><button aria-label={w[7]} type="button" className="grid h-11 w-11 place-items-center rounded-full bg-white/95 shadow" onClick={()=>step(-1)}><ChevronLeft size={20}/></button><span className="rounded-full bg-black/65 px-3 py-1 text-xs text-white">{index+1} / {photos.length}</span><button aria-label={w[8]} type="button" className="grid h-11 w-11 place-items-center rounded-full bg-white/95 shadow" onClick={()=>step(1)}><ChevronRight size={20}/></button></div>}</div>
 <div className={photos.length>1?"hidden min-w-0 grid-cols-2 grid-rows-2 gap-2 sm:grid":"hidden"}>{photos.slice(1,5).map((p,i)=><button key={p} onClick={()=>setIndex(i+1)} className="min-h-0 overflow-hidden rounded-lg" aria-label={name+' '+(i+2)}><HotelPhoto src={p} alt={name} className="aspect-[4/3] h-full w-full rounded-lg"/></button>)}</div></div>;
}

/** Only the current room image is mounted. No unrelated hotel photograph is substituted. */
export function RoomGallery({photos,name,locale}:{photos:string[];name:string;locale:TravelLocale}){
 const [index,setIndex]=useState(0),touch=useRef<{x:number;y:number}|null>(null);const w=advancedHotelWords[locale];
 function step(n:number){if(photos.length>1)setIndex(i=>(i+photos.length+n)%photos.length);}
 return <div className="relative min-w-0" style={{touchAction:'pan-y'}} onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{const t=touch.current;touch.current=null;if(!t)return;const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);}}>
 <HotelPhoto key={photos[index]||'empty'} src={photos[index]} alt={name} className="aspect-[4/3] w-full rounded-lg"/>
 {photos.length>1&&<div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1"><button type="button" aria-label={w[7]} onClick={()=>step(-1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/95 shadow"><ChevronLeft size={18}/></button><span className="rounded-full bg-black/70 px-2 py-1 text-xs text-white">{index+1}/{photos.length}</span><button type="button" aria-label={w[8]} onClick={()=>step(1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/95 shadow"><ChevronRight size={18}/></button></div>}</div>;
}
