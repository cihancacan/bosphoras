'use client';
import {useEffect,useState} from 'react';
import hotels from '@/data/travel/bosAlgoSelectHotels.json';
import {nativeTravelName} from '@/data/travel/localizedNames';
import type {TravelLocale} from '@/lib/travel/i18n';
import type {BosAlgoComparison} from '@/lib/travel/bosAlgoCompare';
import {bosAlgoSelectCopy} from './bosAlgoSelectCopy';
import styles from './BosAlgoSelect.module.css';
import {bosAlgoBookingHref} from '@/lib/travel/bosAlgoSelectBooking';
const sourceNames={booking:'Booking.com',expedia:'Expedia',hotels:'Hotels.com'};
const destinations=['singapore','dubai','las-vegas','dubai','paris','new-york','istanbul','london','maldives','los-angeles','miami','antalya'];
export function BosAlgoSelect({locale}:{locale:TravelLocale}){
 const t=bosAlgoSelectCopy[locale];
 const [comparisons,setComparisons]=useState<BosAlgoComparison[]>([]);
 useEffect(()=>{
  const controller=new AbortController();let timer:ReturnType<typeof setTimeout>|undefined;
  fetch('/api/travel/bosalgo-select',{cache:'no-store',signal:controller.signal}).then(r=>r.ok?r.json():null).then(data=>{
   if(controller.signal.aborted||!Array.isArray(data?.comparisons))return;
   const fresh:BosAlgoComparison[]=data.comparisons.filter((q:BosAlgoComparison)=>Date.parse(q.expiresAt)>Date.now());
   setComparisons(fresh);
   if(fresh.length)timer=setTimeout(()=>setComparisons([]),Math.max(0,Math.min(...fresh.map(q=>Date.parse(q.expiresAt)))-Date.now()));
  }).catch(()=>{/* Editorial fallback remains available. */});
  return()=>{controller.abort();if(timer)clearTimeout(timer);};
 },[]);
 const money=(minor:number,currency:string)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(minor/10**new Intl.NumberFormat(locale,{style:'currency',currency}).resolvedOptions().maximumFractionDigits);
 return <section id="bosalgo-select" aria-labelledby="bosalgo-select-title" className={styles.section} dir={locale==='ar'?'rtl':'ltr'}>
  <p className={styles.eyebrow}>BOSALGO™ SELECT</p>
  <h2 id="bosalgo-select-title" className={styles.title}>{t.title}</h2>
  <p className={styles.intro}>{t.intro}</p>
  <div className={styles.grid}>{hotels.map((hotel,index)=>{
   const q=comparisons.find(q=>q.hotelId===hotel.hotelId);
   return <article key={hotel.key} className={styles.card}>
    <div className={styles.visual}>{hotel.image?<img src={hotel.image} alt={hotel.name} className={styles.image} loading="lazy" width={640} height={480}/>:<span className={styles.monogram} aria-label={t.noImage}>{hotel.name.split(' ').filter(s=>!['The','Al'].includes(s)).slice(0,2).map(s=>s[0]).join('')}</span>}</div>
    <div className={styles.body}>
     <p className={styles.city}>{nativeTravelName(destinations[index],locale,hotel.city)}</p>
     <h3 className={styles.name}>{hotel.name}</h3>
     {q?<div className={styles.details}>
      <p>{q.checkin} → {q.checkout} · 1 {t.room} · {q.adults} {t.adults}{q.childrenAges.length?` · ${q.childrenAges.length} ${t.children} (${q.childrenAges.join(', ')})`:''}</p>
      <p>{q.room} · {t.board}: {q.board}</p>
      <p>{t.total} · Bosphoras</p><p className={styles.price}>{money(q.bosphorasMinor,q.currency)}</p>
      <p>{t.versus} {sourceNames[q.source]}: {money(q.competitorMinor,q.currency)}</p>
      {q.savingMinor>0?<p className={styles.saving}>{t.saving}: {money(q.savingMinor,q.currency)}</p>:null}
      <p>{t.taxes}</p>
      <p>{t.checked} <time dateTime={q.checkedAt}>{new Intl.DateTimeFormat(locale,{dateStyle:'short',timeStyle:'short',timeZone:'UTC'}).format(new Date(q.checkedAt))} UTC</time></p>
      <details><summary>{t.conditions}</summary><p>{q.refundable?t.refundable:t.nonrefundable}</p>{q.cancellation.penalties.map(p=><p key={p.from}>{p.from}: {money(p.amountMinor,q.currency)}</p>)}<p>{t.payment}: {q.paymentTerms}</p><p>{t.market}: {q.market} / {q.nationality}</p></details>
     </div>:<p className={styles.fallback}>{t.fallback}</p>}
     <a className={styles.action} href={bosAlgoBookingHref(hotel.hotelId,locale,q)} aria-label={`${t.action} · ${hotel.name}`}><span>{t.action}</span><span aria-hidden="true">{locale==='ar'?'←':'→'}</span></a>
    </div>
   </article>;
  })}</div>
 </section>;
}
