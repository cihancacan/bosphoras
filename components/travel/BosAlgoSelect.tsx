'use client';
import {useEffect,useState} from 'react';
import hotels from '@/data/travel/bosAlgoSelectHotels.json';
import type {TravelLocale} from '@/lib/travel/i18n';
import type {BosAlgoComparison} from '@/lib/travel/bosAlgoCompare';
import type { BosAlgoPublicRate } from '@/lib/travel/bosAlgoPublicRates';
import { bosAlgoPublicRateCopy } from './bosAlgoPublicRateCopy';
import {bosAlgoSelectCopy,bosAlgoSelectCities} from './bosAlgoSelectCopy';
import styles from './BosAlgoSelect.module.css';
import {bosAlgoBookingHref} from '@/lib/travel/bosAlgoSelectBooking';
const sourceNames={booking:'Booking.com',expedia:'Expedia',hotels:'Hotels.com'};
export function BosAlgoSelect({locale}:{locale:TravelLocale}){
 const t=bosAlgoSelectCopy[locale];
 const copy = bosAlgoPublicRateCopy[locale];
 const [comparisons, setComparisons] = useState<BosAlgoComparison[]>([]);
 const [publicRates, setPublicRates] = useState<BosAlgoPublicRate[]>([]);

 useEffect(() => {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let compared: BosAlgoComparison[] = [];
  let observed: BosAlgoPublicRate[] = [];
  function removeExpired() {
   clearTimeout(timer);
   const now = Date.now();
   compared = compared.filter(rate => Date.parse(rate.expiresAt) > now);
   observed = observed.filter(rate => Date.parse(rate.expiresAt) > now);
   setComparisons(compared);
   setPublicRates(observed);
   const nextExpiry = Math.min(...[...compared, ...observed].map(rate => Date.parse(rate.expiresAt)));
   if (Number.isFinite(nextExpiry)) timer = setTimeout(removeExpired, nextExpiry - now);
  }
  document.addEventListener('visibilitychange', removeExpired);
  fetch('/api/travel/bosalgo-select', { cache: 'no-store', signal: controller.signal })
   .then(response => response.ok ? response.json() : null)
   .then(data => {
    if (controller.signal.aborted || !data) return;
    compared = Array.isArray(data.comparisons) ? data.comparisons : [];
    observed = Array.isArray(data.publicRates) ? data.publicRates : [];
    removeExpired();
   })
   .catch(() => { /* Leave reservation links available during a connection failure. */ });
  return () => {
   controller.abort();
   clearTimeout(timer);
   document.removeEventListener('visibilitychange', removeExpired);
  };
 }, []);
 const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Istanbul' });
 const price = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
 const money=(minor:number,currency:string)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(minor/10**new Intl.NumberFormat(locale,{style:'currency',currency}).resolvedOptions().maximumFractionDigits);
 return <section id="bosalgo-select" aria-labelledby="bosalgo-select-title" className={styles.section} dir={locale==='ar'?'rtl':'ltr'}>
  <p className={styles.eyebrow}>BOSALGO™ SELECT</p>
  <h2 id="bosalgo-select-title" className={styles.title}>{t.title}</h2>
  <p className={styles.intro}>{t.intro}</p>
  <div className={styles.grid}>{hotels.map((hotel,index)=>{
   const q=comparisons.find(q=>q.hotelId===hotel.hotelId);
   const publicRate = publicRates.find(rate => rate.hotelId === hotel.hotelId);
   return <article key={hotel.key} className={styles.card}>
    <div className={styles.visual}>{hotel.image?<img src={hotel.image} alt={hotel.name} className={styles.image} loading="lazy" width={640} height={480}/>:<span className={styles.monogram} aria-label={t.noImage}>{hotel.name.split(' ').filter(s=>!['The','Al'].includes(s)).slice(0,2).map(s=>s[0]).join('')}</span>}</div>
    <div className={styles.body}>
     <p className={styles.city}>{bosAlgoSelectCities[locale][index]}</p>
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
     </div> : publicRate ? <div className={styles.observedRate} data-bosalgo-public-rate>
      <p className={styles.details}>{t.total} · Bosphoras</p>
      <p className={styles.price}>{publicRate.additionalFeesMinor > 0 && '≈ '}{price.format(publicRate.stayTotalMinor / 100)}</p>
      <p className={styles.details}>{copy.fees}</p>
      <p className={styles.details}>{date.formatRange(new Date(publicRate.checkin), new Date(publicRate.checkout))} · 1 {t.room} · {publicRate.adults} {t.adults}</p>
      <p className={styles.details}>{publicRate.room} · {copy[publicRate.board]}</p>
      <p className={styles.details}>{publicRate.freeCancellationBefore ? `${copy.freeBefore} ${date.format(new Date(publicRate.freeCancellationBefore))}` : t.nonrefundable}</p>
      <p className={styles.observedDate}>{copy.observed} <time dateTime={publicRate.checkedAt}>{date.format(new Date(publicRate.checkedAt))}</time> · {copy.confirm}</p>
     </div> : <p className={styles.fallback}>{t.fallback}</p>}
     <a className={styles.action} href={bosAlgoBookingHref(hotel.hotelId,locale,q ?? publicRate)} aria-label={`${t.action} · ${hotel.name}`}><span>{t.action}</span><span aria-hidden="true">{locale==='ar'?'←':'→'}</span></a>
    </div>
   </article>;
  })}</div>
 </section>;
}
