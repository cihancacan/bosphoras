'use client';
import {useEffect,useId,useRef,useState,type TouchEvent} from 'react';
import {hotelUxWords} from './hotelUxWords';
import {hotelPhotoWords} from './hotelPhotoWords';
import {advancedHotelWords} from './advancedHotelWords';
import type {TravelLocale} from '@/lib/travel/i18n';
import styles from './HotelDetailLayout.module.css';
import {uniqueHotelPhotos} from '@/lib/travel/hotelEngineContent';
import {ChevronLeft,ChevronRight,ImageOff,Images,X} from 'lucide-react';
export function HotelPhoto({src,alt,className,priority=false,eager=false,locale='en',thumbnail=false,contain=false,missingLabel}:{src?:string;alt:string;className:string;priority?:boolean;eager?:boolean;locale?:TravelLocale;thumbnail?:boolean;contain?:boolean;missingLabel?:string}){
 const [failed,setFailed]=useState(false),[loaded,setLoaded]=useState(false),[attempt,setAttempt]=useState(0);
 const imgRef=useRef<HTMLImageElement>(null);
 // An eager image may finish before this client component hydrates.
 useEffect(()=>{const img=imgRef.current;if(img?.complete){if(img.naturalWidth>0)setLoaded(true);else setFailed(true);}},[src,attempt]);
 const w=hotelPhotoWords[locale];
 const state=!src?'missing':failed?'error':loaded?'loaded':'loading';
 return <div data-hotel-photo-state={state} className={'relative overflow-hidden bg-[#eef2f3] '+className}>{src&&!failed?<><div aria-hidden="true" className={'absolute inset-0 bg-[#e3eaed] '+(loaded?'hidden':'motion-safe:animate-pulse')}/><img ref={imgRef} {...(priority?{fetchpriority:'high'}:{})} key={attempt} src={src} alt={alt} loading={eager||priority?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)} className={"absolute inset-0 h-full w-full "+(contain?"object-contain":"object-cover")}/></>:<div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-2 text-center text-[#465c68]"><ImageOff size={22} aria-hidden="true"/>{!thumbnail&&<><span className="text-xs">{src?w[1]:missingLabel||w[0]}</span>{src&&attempt<1&&<button type="button" className="min-h-11 px-2 text-xs font-semibold text-[#BF0D51] underline" onClick={()=>{setLoaded(false);setFailed(false);setAttempt(n=>n+1);}}>{w[2]}</button>}</>}</div>}</div>;
}
export function HotelGallery({photos,name,locale='en'}:{photos:string[];name:string;locale?:TravelLocale}){
 const unique=uniqueHotelPhotos(photos), [index,setIndex]=useState(0),[opened,setOpened]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null), touch=useRef<{x:number;y:number}|null>(null), opener=useRef<HTMLElement|null>(null);
 const titleId=useId(), w=advancedHotelWords[locale], label=hotelPhotoWords[locale][3], ux=hotelUxWords(locale);
 const current=Math.min(index,Math.max(0,unique.length-1));
 function step(n:number){if(unique.length>1)setIndex(i=>(i+unique.length+n)%unique.length);}
 function open(i:number){opener.current=document.activeElement as HTMLElement;setIndex(i);setOpened(true);}
 useEffect(()=>{if(!opened)return;const el=dialog.current;if(!el)return;if(!el.open)el.showModal();const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous;if(el.open)el.close();opener.current?.focus();};},[opened]);
 function swipeStart(e:TouchEvent){touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}
 function swipeEnd(e:TouchEvent){const t=touch.current;touch.current=null;if(!t)return;const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);}
 const arrows=()=><><div className={styles.galleryControls}><button aria-label={w[7]} type="button" className={styles.galleryArrow} onClick={()=>step(-1)}><ChevronLeft size={22}/></button><button aria-label={w[8]} type="button" className={styles.galleryArrow} onClick={()=>step(1)}><ChevronRight size={22}/></button></div><span aria-live="polite" className={styles.carouselCounter}>{current+1} / {unique.length}</span></>;
 if(!unique.length)return <HotelPhoto alt={name} locale={locale} className="aspect-[16/9] w-full rounded-xl max-h-[390px]"/>;
 return <div className={styles.gallery}>
 <div className={styles.desktopGallery} data-count={Math.min(unique.length,5)}>
 {unique.slice(0,5).map((p,i)=><button key={p} type="button" className={styles.galleryTile} onClick={()=>open(i)} aria-label={label+' '+(i+1)}><HotelPhoto src={p} alt={name} locale={locale} thumbnail eager={i<3} priority={i===0} className="h-full w-full"/></button>)}
 <button type="button" className={styles.allPhotos} onClick={()=>open(0)}><Images size={18}/>{label} ({unique.length})</button>
 </div>
 <div className={styles.mobileGallery} onTouchStart={swipeStart} onTouchEnd={swipeEnd}>
 <button type="button" className={styles.mobilePhoto} aria-label={label} onClick={()=>open(current)}><HotelPhoto key={unique[current]} src={unique[current]} alt={name} locale={locale} thumbnail eager priority={current===0} className="h-full w-full"/></button>
 <button type="button" className={styles.mobileAllPhotos} aria-label={label} onClick={()=>open(current)}><Images size={18}/> {unique.length}</button>
 {unique.length>1&&arrows()}
 </div>
 {opened&&<dialog ref={dialog} aria-labelledby={titleId} className={styles.photoDialog} onCancel={e=>{e.preventDefault();setOpened(false);}} onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}if(e.key==='ArrowRight'){e.preventDefault();step(1);}}}>
 <div className={styles.dialogHeader}><h2 id={titleId} className="min-w-0 font-semibold">{name}</h2><button type="button" autoFocus aria-label={ux.close} className={styles.galleryArrow} onClick={()=>setOpened(false)}><X size={24}/></button></div>
 <div className={styles.dialogImage} onTouchStart={swipeStart} onTouchEnd={swipeEnd}><HotelPhoto key={unique[current]} src={unique[current]} alt={name+' '+(current+1)} locale={locale} eager contain className="h-full w-full !bg-[#13252f]"/>{unique.length>1&&arrows()}</div>
 <div className={styles.dialogRail}>{unique.slice(Math.max(0,current-4),Math.min(unique.length,Math.max(0,current-4)+9)).map((p,i)=>{const offset=Math.max(0,current-4)+i;return <button type="button" key={p} aria-label={label+' '+(offset+1)} aria-current={offset===current?'true':undefined} className={styles.dialogThumb} onClick={()=>setIndex(offset)}><HotelPhoto src={p} thumbnail alt={name} locale={locale} className="h-full w-full"/></button>;})}</div>
 </dialog>}
 </div>;
}

/** One image at a time, with centred arrows and horizontal swipe. */
export function HotelPhotoCarousel({photos,name,locale,priority=false,eager=false,className='',missingLabel}:{priority?:boolean;eager?:boolean;photos:string[];name:string;locale:TravelLocale;className?:string;missingLabel?:string}){
 const unique=uniqueHotelPhotos(photos),[slide,setSlide]=useState(0),touch=useRef<{x:number;y:number}|null>(null);const w=advancedHotelWords[locale],index=Math.min(slide,Math.max(0,unique.length-1));
 function step(n:number){if(unique.length>1)setSlide(i=>(i+unique.length+n)%unique.length);}
 return <div className={styles.singleCarousel+' '+className} style={{touchAction:'pan-y'}} onPointerDown={e=>e.stopPropagation()} onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchCancel={()=>{touch.current=null;}} onTouchEnd={e=>{const t=touch.current;touch.current=null;if(!t)return;const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.4)step(dx<0?1:-1);}}>
 <HotelPhoto eager={eager||priority||index!==0} priority={priority} key={unique[index]||'empty'} src={unique[index]} alt={name} locale={locale} missingLabel={missingLabel} className={styles.carouselImage}/>
 {unique.length>1&&<><div className={styles.galleryControls}><button type="button" aria-label={w[7]} onClick={()=>step(-1)} className={styles.galleryArrow}><ChevronLeft size={19}/></button><button type="button" aria-label={w[8]} onClick={()=>step(1)} className={styles.galleryArrow}><ChevronRight size={19}/></button></div><span aria-live="polite" className={styles.carouselCounter}>{index+1}/{unique.length}</span></>}
 </div>;
}
/** No unrelated hotel photo is substituted for a room. */
export function RoomGallery({photos,name,locale,priority=false,eager=false}:{priority?:boolean;eager?:boolean;photos:string[];name:string;locale:TravelLocale}){
 return <div className="min-w-0 space-y-1"><HotelPhotoCarousel photos={photos} name={name} locale={locale} priority={priority} eager={eager} missingLabel={hotelUxWords(locale).roomPhoto}/>{!photos.length&&<a href="#hotel-gallery" className="inline-flex min-h-11 items-center text-xs font-semibold text-[#BF0D51] underline">{hotelPhotoWords[locale][3]}</a>}</div>;
}
