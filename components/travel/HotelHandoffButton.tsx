'use client';
import {trackConversion} from '@/lib/conversionAnalytics';
import {useEffect,useId,useRef,useState} from 'react';
import type {StaySummary} from './HotelCheckout';
import {X,ArrowRight} from 'lucide-react';
import {hotelUxWords} from './hotelUxWords';
import type {TravelLocale} from '@/lib/travel/i18n';
import type {SearchRoom} from '@/lib/travel/nuiteeWidgetOccupancy';
const publicBooking:Record<TravelLocale,string>={
 fr:'Réserver au tarif public',en:'Book at public rate',tr:'Standart fiyatla rezervasyon yap',
 de:'Zum regulären Preis buchen',es:'Reservar a tarifa pública',it:'Prenota alla tariffa pubblica',
 pt:'Reservar à tarifa pública',ru:'Забронировать по обычному тарифу',ar:'احجز بالسعر العام',zh:'按公开价预订'
};
export function HotelHandoffButton({locale,href,direct=false,summary,hotel,checkin,checkout,rooms,roomNames=[],plans=[],amount,priceLabel,currency}:{locale:TravelLocale;href:string;direct?:boolean;summary?:StaySummary;hotel:string;checkin:string;checkout:string;rooms:SearchRoom[];roomNames?:string[];plans?:string[];amount?:number;priceLabel?:string;currency:string}){
 const w=hotelUxWords(locale),dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),lock=useRef(false),timer=useRef<number>(),id=useId(),[open,setOpen]=useState(false),[busy,setBusy]=useState(false);
 const money=(value:number)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(value);
 const date=(value:string)=>new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
 useEffect(()=>{if(!open)return;const el=dialog.current;if(!el)return;const overflow=document.body.style.overflow;el.showModal();document.body.style.overflow='hidden';return()=>{if(el.open)el.close();document.body.style.overflow=overflow;trigger.current?.focus({preventScroll:true});};},[open]);
 useEffect(()=>{const reset=()=>{lock.current=false;setBusy(false);window.clearTimeout(timer.current);setOpen(false)};window.addEventListener('pageshow',reset);return()=>{window.removeEventListener('pageshow',reset);window.clearTimeout(timer.current)};},[]);
 const button='inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#BF0D51] px-4 py-3 text-center text-sm font-semibold text-white [overflow-wrap:anywhere] hover:bg-[#9E0B43] disabled:opacity-60';
 function review(club=false){
  trackConversion('hotel_offer_select',{service_id:'hotels',language:locale});
  if(!direct||!summary||!amount){setOpen(true);return;}
  try{
   const key=crypto.randomUUID();
   const entry={club,summary,href,hotel,locale,checkin,checkout,rooms,roomNames,plans,amount,priceLabel,currency,back:location.pathname+location.search+'#rooms',created:Date.now()};
   sessionStorage.setItem('hotel-review:'+key,JSON.stringify(entry));
   window.location.assign('/travel/checkout?stay='+key);
  }catch{setOpen(true);}
 }
 return <>
  <button ref={trigger} type="button" className={button} aria-haspopup={direct?undefined:"dialog"} onClick={()=>review()}>{direct?publicBooking[locale]:w.verify}</button>
  {direct&&summary?.clubProof&&<button type="button" className="mt-2 min-h-11 w-full rounded-lg border border-[#bf0d51] bg-white px-3 text-sm font-semibold text-[#a00b43]" onClick={()=>review(true)}>{locale==='fr'?'Vérifier mon tarif Club −10 %':'Bosphoras Club −10%'}</button>}
  {open&&<dialog ref={dialog} aria-labelledby={id} onCancel={e=>{e.preventDefault();setOpen(false)}} className="m-auto max-h-[90dvh] w-[min(94vw,480px)] max-w-full overflow-y-auto rounded-2xl border border-[#dce6e9] bg-white p-5 text-[#183341] shadow-xl backdrop:bg-black/40" dir={locale==='ar'?'rtl':'ltr'} lang={locale}>
   <div className="flex items-center justify-between gap-2"><h2 id={id} className="text-xl font-bold">{w.stay}</h2><button type="button" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border" aria-label={w.close} onClick={()=>setOpen(false)}><X size={20}/></button></div>
   <p className="mt-3 break-words text-lg font-bold">{hotel}</p><p className="mt-1 text-sm text-[#465c68]">{date(checkin)} – {date(checkout)}</p>
   <div className="mt-3 space-y-2 rounded-lg border p-3">{rooms.map((room,i)=><div key={i} className="min-w-0 border-b pb-2 last:border-b-0 last:pb-0"><p className="font-semibold [overflow-wrap:anywhere]">{w.room} {i+1}{roomNames[i]?' · '+roomNames[i]:''}</p><p className="text-sm">{room.adults} {w.adults}{room.children.length>0?' · '+room.children.length+' '+w.children+' ('+room.children.join(', ')+')':''}</p>{plans[i]&&<p className="text-sm text-[#465c68]">{plans[i]}</p>}</div>)}
    {typeof amount==='number'&&Number.isFinite(amount)&&<div className="border-t pt-2"><p className="text-xs text-[#465c68]">{priceLabel||w.total}</p><p className="text-xl font-bold [overflow-wrap:anywhere]">{money(amount)}</p></div>}
   </div>
   <p className="my-4 text-sm leading-relaxed">{direct?w.priceChanged:w.handoff}</p>
   <a href={href} referrerPolicy="no-referrer" className={button} aria-disabled={busy||undefined} onClick={e=>{if(lock.current){e.preventDefault();return;}if(e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){lock.current=true;setBusy(true);timer.current=window.setTimeout(()=>{lock.current=false;setBusy(false)},10000)}}}>{w.continue}<ArrowRight size={18}/></a>
  </dialog>}
 </>;
}

