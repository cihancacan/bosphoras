'use client';
import {useEffect,useRef,useState} from 'react';
import {hotelUxWords} from './hotelUxWords';
import {hotelPhotoWords} from './hotelPhotoWords';
import {advancedHotelWords} from './advancedHotelWords';
import type {TravelLocale} from '@/lib/travel/i18n';
import {ChevronLeft,ChevronRight,ImageOff} from 'lucide-react';
export function HotelPhoto({src,alt,className,priority=false,eager=false,locale='en',thumbnail=false,missingLabel}:{src?:string;alt:string;className:string;priority?:boolean;eager?:boolean;locale?:TravelLocale;thumbnail?:boolean;missingLabel?:string}){
 const [failed,setFailed]=useState(false),[loaded,setLoaded]=useState(false),[attempt,setAttempt]=useState(0);
 const imgRef=useRef<HTMLImageElement>(null);
 // An eager image may finish before this client component hydrates.
 useEffect(()=>{const img=imgRef.current;if(img?.complete){if(img.naturalWidth>0)setLoaded(true);else setFailed(true);}},[src,attempt]);
 const w=hotelPhotoWords[locale];
 const state=!src?'missing':failed?'error':loaded?'loaded':'loading';
 return <div data-hotel-photo-state={state} className={'relative overflow-hidden bg-[#eef2f3] '+className}>{src&&!failed?<><div aria-hidden="true" className={'absolute inset-0 bg-[#e3eaed] '+(loaded?'hidden':'motion-safe:animate-pulse')}/><img ref={imgRef} {...(priority?{fetchpriority:'high'}:{})} key={attempt} src={src} alt={alt} loading={eager||priority?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)} className="absolute inset-0 h-full w-full object-cover"/></>:<div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-2 text-center text-[#465c68]"><ImageOff size={22} aria-hidden="true"/>{!thumbnail&&<><span className="text-xs">{src?w[1]:missingLabel||w[0]}</span>{src&&attempt<1&&<button type="button" className="min-h-11 px-2 text-xs font-semibold text-[#BF0D51] underline" onClick={()=>{setLoaded(false);setFailed(false);setAttempt(n=>n+1);}}>{w[2]}</button>}</>}</div>}</div>;
}
export function HotelGallery({photos,name,locale='en'}:{photos:string[];name:string;locale?:TravelLocale}){
 const [index,setIndex]=useState(0);const touch=useRef<{x:number;y:number}|null>(null);const w=advancedHotelWords[locale];
 function step(n:number){if(photos.length>1)setIndex(i=>(i+photos.length+n)%photos.length);}
 return <div className={photos.length>1?"grid gap-2 sm:grid-cols-[2fr_1fr]":"grid gap-2"}><div className="relative min-w-0" style={{touchAction:"pan-y"}} onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{const t=touch.current;touch.current=null;if(!t)return;const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);}}><HotelPhoto key={photos[index]||'empty'} src={photos[index]} alt={name} locale={locale} eager priority={index===0} className="aspect-[4/3] w-full rounded-xl sm:aspect-[16/9] sm:max-h-[420px]"/>
 {photos.length>1&&<div className="absolute inset-x-3 bottom-3 flex items-center justify-between"><button aria-label={w[7]} type="button" className="grid h-11 w-11 place-items-center rounded-full bg-white/95 shadow" onClick={()=>step(-1)}><ChevronLeft size={20}/></button><span className="rounded-full bg-black/65 px-3 py-1 text-xs text-white">{index+1} / {photos.length}</span><button aria-label={w[8]} type="button" className="grid h-11 w-11 place-items-center rounded-full bg-white/95 shadow" onClick={()=>step(1)}><ChevronRight size={20}/></button></div>}</div>
 <div className={photos.length>1?"hidden min-w-0 grid-cols-2 grid-rows-2 gap-2 sm:grid":"hidden"}>{photos.slice(1,5).map((p,i)=><button key={p} onClick={()=>setIndex(i+1)} className="min-h-0 overflow-hidden rounded-lg" aria-label={name+' '+(i+2)}><HotelPhoto src={p} alt={name} locale={locale} thumbnail className="aspect-[4/3] h-full w-full rounded-lg"/></button>)}</div></div>;
}

/** Only the current room image is mounted. No unrelated hotel photograph is substituted. */
export function RoomGallery({photos,name,locale,priority=false,eager=false}:{priority?:boolean;eager?:boolean;photos:string[];name:string;locale:TravelLocale}){
 const [index,setIndex]=useState(0),touch=useRef<{x:number;y:number}|null>(null);const w=advancedHotelWords[locale];
 function step(n:number){if(photos.length>1)setIndex(i=>(i+photos.length+n)%photos.length);}
 if(!photos.length)return <div className="min-w-0 space-y-1"><HotelPhoto alt={name} locale={locale} missingLabel={hotelUxWords(locale).roomPhoto} className="aspect-[4/3] w-full rounded-lg"/><a href="#hotel-gallery" className="inline-flex min-h-11 items-center text-xs font-semibold text-[#BF0D51] underline">{hotelPhotoWords[locale][3]}</a></div>;
 return <div className="relative min-w-0" style={{touchAction:'pan-y'}} onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{const t=touch.current;touch.current=null;if(!t)return;const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);}}>
 <HotelPhoto eager={eager||priority||index!==0} priority={priority||index!==0} key={photos[index]||'empty'} src={photos[index]} alt={name} locale={locale} className="aspect-[4/3] w-full rounded-lg"/>
 {photos.length>1&&<div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1"><button type="button" aria-label={w[7]} onClick={()=>step(-1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/95 shadow"><ChevronLeft size={18}/></button><span className="rounded-full bg-black/70 px-2 py-1 text-xs text-white">{index+1}/{photos.length}</span><button type="button" aria-label={w[8]} onClick={()=>step(1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/95 shadow"><ChevronRight size={18}/></button></div>}</div>;
}

