'use client';
import {useEffect,useRef,useState,type ReactNode,type MouseEvent} from 'react';
import {createPortal} from 'react-dom';
import {SearchMaskIndicator} from './SearchMaskIndicator';
import {hotelLoadingCopy} from './hotelLoadingCopy';
import type {TravelLocale} from '@/lib/travel/i18n';
import s from './HotelReservation.module.css';
type Kind='search'|'hotel'|'results';
/** Indeterminate only: no invented percentage or supplier completion claim. */
export function HotelSearchProgress({locale,kind='search'}:{locale:TravelLocale;kind?:Kind}){
 const [mounted,setMounted]=useState(false);
 const [slow,setSlow]=useState(false);
 useEffect(()=>{setMounted(true);const timer=window.setTimeout(()=>setSlow(true),8000);return()=>window.clearTimeout(timer);},[]);
 const w=hotelLoadingCopy[locale];
 const body=<div className={s.hotelLoadingOverlay} lang={locale} dir={locale==='ar'?'rtl':'ltr'}><div className={s.hotelLoadingCard} role="status" aria-live="polite" aria-atomic="true"><span className={s.hotelLoadingBrand}><SearchMaskIndicator/></span><strong>{kind==='search'?w[0]:kind==='hotel'?w[2]:w[3]}</strong><p>{slow?w[4]:kind==='search'?w[1]:w[3]}</p><div className={s.hotelLoadingTrack} aria-hidden="true"><span/></div></div></div>;
 return mounted?createPortal(body,document.body):null;
}
/** Keep native href (including open-in-new-tab); lock ordinary navigation until page change. */
export function HotelNavigationLink({href,locale,kind='results',className,children,onNavigate}:{href:string;locale:TravelLocale;kind?:Kind;className?:string;children:ReactNode;onNavigate?:()=>void}){
 const [busy,setBusy]=useState(false),locked=useRef(false),timer=useRef<number>();
 useEffect(()=>{const reset=()=>{locked.current=false;setBusy(false);window.clearTimeout(timer.current);};window.addEventListener('pageshow',reset);return()=>{window.removeEventListener('pageshow',reset);window.clearTimeout(timer.current);};},[]);
 function click(e:MouseEvent<HTMLAnchorElement>){
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
  e.preventDefault();if(locked.current)return;onNavigate?.();locked.current=true;setBusy(true);
  timer.current=window.setTimeout(()=>{locked.current=false;setBusy(false);},35000);
  // Give the browser one painted frame before leaving for the server-rendered result.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{try{window.location.assign(href);}catch{locked.current=false;setBusy(false);window.clearTimeout(timer.current);}}));
 }
 return <><a href={href} className={className} onClick={click} aria-disabled={busy||undefined} aria-busy={busy||undefined}>{busy?<><SearchMaskIndicator/>{hotelLoadingCopy[locale][kind==='hotel'?2:3]}</>:children}</a>{busy&&<HotelSearchProgress locale={locale} kind={kind}/>}</>;
}

