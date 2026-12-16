'use client';
import {useState} from 'react';
import {ChevronLeft,ChevronRight,ImageOff} from 'lucide-react';
export function HotelPhoto({src,alt,className,eager=false}:{src?:string;alt:string;className:string;eager?:boolean}){
 const [failed,setFailed]=useState(false),[loaded,setLoaded]=useState(false);
 return <div className={'relative overflow-hidden bg-[#eef2f3] '+className}>{src&&!failed?<><div aria-hidden="true" className={'absolute inset-0 bg-[#e3eaed] '+(loaded?'hidden':'animate-pulse')}/><img src={src} alt={alt} loading={eager?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)} className="absolute inset-0 h-full w-full object-cover"/></>:<div className="absolute inset-0 grid place-items-center text-[#91a2aa]" aria-hidden="true"><ImageOff size={24}/></div>}</div>;
}
export function HotelGallery({photos,name}:{photos:string[];name:string}){
 const [index,setIndex]=useState(0);
 return <div className="grid gap-2 sm:grid-cols-[2fr_1fr]"><div className="relative min-w-0"><HotelPhoto key={photos[index]||'empty'} src={photos[index]} alt={name} eager className="aspect-[16/9] max-h-[360px] w-full rounded-xl"/>
 {photos.length>1&&<div className="absolute inset-x-3 bottom-3 flex items-center justify-between"><button aria-label="Previous photo" className="grid h-10 w-10 place-items-center rounded-full bg-white/95 shadow" onClick={()=>setIndex((index+photos.length-1)%photos.length)}><ChevronLeft size={20}/></button><span className="rounded-full bg-black/65 px-3 py-1 text-xs text-white">{index+1} / {photos.length}</span><button aria-label="Next photo" className="grid h-10 w-10 place-items-center rounded-full bg-white/95 shadow" onClick={()=>setIndex((index+1)%photos.length)}><ChevronRight size={20}/></button></div>}</div>
 <div className="hidden min-w-0 grid-cols-2 grid-rows-2 gap-2 sm:grid">{photos.slice(1,5).map((p,i)=><button key={p} onClick={()=>setIndex(i+1)} className="min-h-0 overflow-hidden rounded-lg" aria-label={name+' '+(i+2)}><HotelPhoto src={p} alt={name} className="aspect-[4/3] h-full w-full rounded-lg"/></button>)}</div></div>;
}
