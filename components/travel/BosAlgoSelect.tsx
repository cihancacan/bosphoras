'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Building2, ChevronDown, Info, X } from 'lucide-react';
import initialHotels from '@/data/travel/bosAlgoSelectHotels.json';
import {occupancySummary} from '@/lib/travel/bosAlgoManualStay';
import type { BosAlgoHotel } from '@/lib/travel/bosAlgoHotelCatalog';
import ratingsSnapshot from '@/data/travel/bosAlgoSelectRatings.json';
import type { TravelLocale } from '@/lib/travel/i18n';
import type { BosAlgoComparison } from '@/lib/travel/bosAlgoCompare';
import type { BosAlgoPublicRate } from '@/lib/travel/bosAlgoPublicRates';
import { comparisonCopy, competitorNames, competitorLogos } from '@/lib/travel/bosAlgoManualComparison';
import { promotionLabel, badgeTextColor, priceLockCopy } from '@/lib/travel/bosAlgoPromotions';
import { bosAlgoBookingHref } from '@/lib/travel/bosAlgoSelectBooking';
import { bosAlgoCardCopy, bosAlgoPublicRateCopy } from './bosAlgoPublicRateCopy';
import { bosAlgoSelectCopy, bosAlgoSelectCities } from './bosAlgoSelectCopy';
import { bosAlgoCurrencyCopy } from './bosAlgoCurrencyCopy';
import { bosAlgoCurrencies } from '@/lib/travel/bosAlgoCurrency';
import { BosAlgoCurrencyPicker } from './BosAlgoCurrencyPicker';
import styles from './BosAlgoSelect.module.css';
import { whyTravelCopy } from './whyTravelCopy';
import { trackConversion } from '@/lib/conversionAnalytics';

const sourceNames = { booking: 'Booking.com', expedia: 'Expedia', hotels: 'Hotels.com' };
const ratings = ratingsSnapshot.hotels as Record<string,{starRating:number|null;rating:number|null;reviewCount:number|null;checkedAt:string}>;
const ratingCopy:Record<TravelLocale,{stars:string;reviews:string;guest:string}>={
 fr:{stars:'étoiles',reviews:'avis',guest:'Note clients'},
 en:{stars:'stars',reviews:'reviews',guest:'Guest rating'},
 de:{stars:'Sterne',reviews:'Bewertungen',guest:'Gästebewertung'},
 tr:{stars:'yıldız',reviews:'yorum',guest:'Misafir puanı'},
 es:{stars:'estrellas',reviews:'opiniones',guest:'Puntuación de huéspedes'},
 it:{stars:'stelle',reviews:'recensioni',guest:'Valutazione ospiti'},
 pt:{stars:'estrelas',reviews:'avaliações',guest:'Nota dos hóspedes'},
 ru:{stars:'звёзд',reviews:'отзывов',guest:'Оценка гостей'},
 ar:{stars:'نجوم',reviews:'تقييمات',guest:'تقييم الضيوف'},
 zh:{stars:'星级',reviews:'条点评',guest:'住客评分'},
};
function HotelRating({hotelId,locale}:{hotelId:string|null;locale:TravelLocale}){
 const entry=hotelId?ratings[hotelId]:undefined;
 if(!entry) return null;
 const copy=ratingCopy[locale];
 const format=new Intl.NumberFormat(locale);
 const score=new Intl.NumberFormat(locale,{minimumFractionDigits:1,maximumFractionDigits:1});
 const stars=entry.starRating;
 return <div className={styles.hotelRating} data-bosalgo-rating="" title={'Nuitée · '+entry.checkedAt.slice(0,10)}>
   {stars!==null && <span className={styles.hotelStars} aria-label={format.format(stars)+' '+copy.stars}>{Number.isInteger(stars)?'★'.repeat(stars):format.format(stars)+' ★'}</span>}
   {entry.rating!==null && entry.reviewCount!==null && <div className={styles.guestRating}><span className={styles.ratingScore} aria-label={copy.guest+' '+score.format(entry.rating)+'/10'}><bdi>{score.format(entry.rating)}/10</bdi></span><span className={styles.ratingCount}><bdi>{format.format(entry.reviewCount)}</bdi> {copy.reviews}</span></div>}
 </div>;
}

const closeInfoCopy:Record<TravelLocale,string>={fr:'Fermer',en:'Close',de:'Schließen',tr:'Kapat',es:'Cerrar',it:'Chiudi',pt:'Fechar',ru:'Закрыть',ar:'إغلاق',zh:'关闭'};
function OfferInformation({title,hotel,locale,children}:{title:string;hotel:string;locale:TravelLocale;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null);
 const content=useRef<HTMLDivElement>(null);
 const gesture=useRef<{x:number;y:number;outside:boolean}|null>(null);
 const titleId=useId();
 const [opened,setOpened]=useState(false);
 function close(){if(dialog.current?.open)dialog.current.close();}
 return <>
  <button type="button" className={styles.informationButton} aria-label={title+' · '+hotel} title={title} aria-haspopup="dialog" aria-expanded={opened} onClick={()=>{if(dialog.current&&!dialog.current.open){dialog.current.showModal();setOpened(true);}}}><Info aria-hidden="true"/></button>
  <dialog ref={dialog} className={styles.informationDialog} aria-labelledby={titleId} dir={locale==='ar'?'rtl':'ltr'} onClose={()=>setOpened(false)} onClick={e=>{if(e.target===e.currentTarget)close();}} onWheel={e=>{if(e.target===e.currentTarget||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!content.current||content.current.scrollHeight<=content.current.clientHeight)close();}} onTouchStart={e=>{const t=e.touches[0];if(t)gesture.current={x:t.clientX,y:t.clientY,outside:e.target===e.currentTarget};}} onTouchEnd={e=>{const start=gesture.current,t=e.changedTouches[0];gesture.current=null;if(!start||!t)return;const dx=Math.abs(t.clientX-start.x),dy=Math.abs(t.clientY-start.y);const scrollable=!!content.current&&content.current.scrollHeight>content.current.clientHeight+2;if(dx>35&&dx>dy||dy>40&&(start.outside||!scrollable))close();}}>
   <div className={styles.informationHeader}><div><h3 id={titleId}>{title}</h3><p>{hotel}</p></div><button type="button" autoFocus className={styles.informationClose} onClick={close} aria-label={closeInfoCopy[locale]}><X aria-hidden="true"/></button></div>
   <div ref={content} className={styles.informationContent}>{children}</div>
  </dialog>
 </>;
}

export function BosAlgoSelect({ locale }: { locale: TravelLocale }) {
  const t = bosAlgoSelectCopy[locale];
  const copy = bosAlgoPublicRateCopy[locale];
  const labels = bosAlgoCardCopy[locale];
  const currencyCopy = bosAlgoCurrencyCopy[locale];
  const [preference, setPreference] = useState('auto');
  const [ready, setReady] = useState(false);
  const [currency, setCurrency] = useState('EUR');
  const [currencies, setCurrencies] = useState(bosAlgoCurrencies);
  const [exchange, setExchange] = useState<{updatedAt:string;expiresAt:string} | null>(null);
  const [currencyUnavailable, setCurrencyUnavailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hotels,setHotels]=useState<BosAlgoHotel[]>([]);
  const [desktop, setDesktop] = useState(false);
  const [extraPages, setExtraPages] = useState(0);
  const gridId = useId();

  useEffect(() => {
    // Match the four-column desktop grid in BosAlgoSelect.module.css.
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('bosphoras.bosalgo.currency');
      if (saved && bosAlgoCurrencies.includes(saved)) setPreference(saved);
    } catch { /* Private browsing may disable storage. */ }
    setReady(true);
  }, []);

  function chooseCurrency(value: string) {
    setPreference(value);
    try { localStorage.setItem('bosphoras.bosalgo.currency', value); } catch { /* Selection still works for this visit. */ }
  }
  const [comparisons, setComparisons] = useState<BosAlgoComparison[]>([]);
  const [publicRates, setPublicRates] = useState<BosAlgoPublicRate[]>([]);
  const [stay, setStay] = useState<{checkin:string;checkout:string;adults:number;childrenAges:number[]} | null>(null);

  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    setLoading(true);
    setComparisons([]);
    setPublicRates([]);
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
      const nextExpiry = Math.min(...[...compared, ...observed].map(rate => Date.parse(rate.expiresAt)),...observed.map(rate=>Date.parse(rate.promotion?.lockedUntil||'')).filter(value=>value>now));
      if (Number.isFinite(nextExpiry)) timer = setTimeout(removeExpired, Math.min(2147483647,nextExpiry - now));
    }

    document.addEventListener('visibilitychange', removeExpired);
    const params = new URLSearchParams({language: navigator.language || locale});
    if (preference !== 'auto') params.set('currency', preference);
    fetch('/api/travel/bosalgo-select?' + params, { cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (controller.signal.aborted || !data) return;
        setHotels(Array.isArray(data.hotels)?data.hotels:[]);
        compared = Array.isArray(data.comparisons) ? data.comparisons : [];
        observed = Array.isArray(data.publicRates) ? data.publicRates : [];
        setStay(data.stay || null);
        setCurrency(data.currency || 'EUR');
        setCurrencies(Array.isArray(data.currencies) ? data.currencies : ['EUR']);
        setExchange(data.exchange || null);
        setCurrencyUnavailable(preference !== 'auto' && data.currency !== preference);
        removeExpired();
      })
      .catch(() => { /* Reservation links remain usable when rates are unavailable. */ })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', removeExpired);
    };
  }, [ready, preference, locale]);

  const creditsHref = locale === 'fr' ? '/travel/credits' : `/${['ru','ar'].includes(locale) ? locale : 'en'}/travel/credits`;
  const date = new Intl.DateTimeFormat(locale, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Istanbul',
  });

  function money(minor: number, currency: string) {
    const format = new Intl.NumberFormat(locale, { style: 'currency', currency });
    const digits = format.resolvedOptions().maximumFractionDigits;
    return format.format(minor / 10 ** digits);
  }

  const priority = ['bellagio','rixos-tersane-istanbul','fontainebleau-miami','peninsula-istanbul'];
  const orderedHotels = hotels.map((hotel,index)=>({hotel,index})).sort((a,b)=>(priority.indexOf(a.hotel.key)<0?priority.length+a.index:priority.indexOf(a.hotel.key))-(priority.indexOf(b.hotel.key)<0?priority.length+b.index:priority.indexOf(b.hotel.key)));
  const visibleCount = (desktop ? 8 : 6) + extraPages * (desktop ? 4 : 2);
  const cityLabel=(hotel:BosAlgoHotel)=>{const index=initialHotels.findIndex(item=>item.hotelId===hotel.hotelId);return index>=0?bosAlgoSelectCities[locale][index]:hotel.city;};
  return (
    <section id="bosalgo-select" aria-labelledby="bosalgo-select-title" className={styles.section} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <p className={styles.eyebrow}>Technology — BosAlgo™ Select</p>
      <h2 id="bosalgo-select-title" className={styles.title}>{locale==='fr'?<><span className={styles.titleLine}>Des hôtels d’exception.</span>{' '}<span className={styles.titleLine}>Des prix exceptionnels.</span></>:t.title}</h2>
      <p className={styles.intro}>{t.intro}</p>
      <BosAlgoCurrencyPicker
        locale={locale}
        currency={currency}
        preference={preference}
        currencies={currencies}
        loading={loading}
        unavailable={currencyUnavailable}
        onChoose={chooseCurrency}
      />
      {ready && !loading && comparisons.length === 0 && publicRates.length === 0 && <p className={styles.fallback}>{t.fallback}</p>}
      <div id={gridId} className={styles.grid} aria-busy={loading}>
        {orderedHotels.slice(0, visibleCount).map(({hotel}) => {
          const comparison = comparisons.find(rate => rate.hotelId === hotel.hotelId);
          const observation = publicRates.find(rate => rate.hotelId === hotel.hotelId);
          const rate = comparison ?? observation;
          const stayTotal = comparison?.bosphorasMinor ?? observation?.stayTotalMinor;
          const stayDates = rate ? [new Date(rate.checkin), new Date(rate.checkout)] as const : null;
          const nights = stayDates ? (stayDates[1].getTime() - stayDates[0].getTime()) / 86400000 : 0;
          const nightlyPrice = stayTotal !== undefined && rate && nights > 0
            ? money(Math.round(stayTotal / nights), rate.currency) : null;
          if (!rate || !nightlyPrice || stayTotal === undefined) {
            return (
              <article key={hotel.key} className={styles.card}>
                <div className={styles.visual}>
                  {hotel.image
                    ? <img src={hotel.image} alt={hotel.name} className={styles.image} loading="lazy" width={640} height={480} />
                    : <Building2 className={styles.emptyVisual} aria-hidden="true" />}
                </div>
                <div className={styles.body}>
                  <div className={styles.identity}>
                    <p className={styles.city}>{cityLabel(hotel)}</p>
                    <h3 className={styles.name}>{hotel.name}</h3>
                  <HotelRating hotelId={hotel.hotelId} locale={locale} />
                  </div>
                  <a className={styles.action} href={bosAlgoBookingHref(hotel.hotelId, locale, stay && hotel.hotelId ? {...stay, hotelId: hotel.hotelId, currency} : undefined, currency)} aria-label={`${t.action} · ${hotel.name}`} onClick={()=>trackConversion("bosalgo_select_click",{service_id:"hotels",hotel_id:hotel.hotelId,language:locale})}>
                    <span>{t.action}</span><span aria-hidden="true">{locale === 'ar' ? '←' : '→'}</span>
                  </a>
                </div>
              </article>
            );
          }
          const manualComparisons=observation?.competitors||[];
          const roomCount=observation?.occupancies?.length||1;
          const summary=occupancySummary[locale];
          const roomText=roomCount+' '+(roomCount===1?summary.room:summary.rooms);
          const nightText=nights+' '+(nights===1?summary.night:summary.nights);
          const promotion=observation?.promotion;
          const comparisonLabels=comparisonCopy[locale];
          const locked=promotion?.key==='bosalgo_locked'&&!!promotion.lockedUntil&&Date.parse(promotion.lockedUntil)>Date.now();
          const promotionText=promotion?promotionLabel(promotion.key==='bosalgo_locked'&&!locked?'bosalgo_detected':promotion.key,locale,promotion.label,promotion.labels):'';
          const board = comparison ? `${t.board}: ${comparison.board}` : observation&&observation.board!=='unknown' ? copy[observation.board] : '';

          return (
            <article key={hotel.key} className={styles.card}>
              <div className={styles.visual}>
                {promotion && promotionText && <span className={styles.promotionBadge} title={promotionText} style={{backgroundColor:promotion.color,color:badgeTextColor(promotion.color)}}>{promotionText}</span>}
                {hotel.image
                  ? <img src={hotel.image} alt={hotel.name} className={styles.image} loading="lazy" width={640} height={480} />
                  : <Building2 className={styles.emptyVisual} aria-hidden="true" />}
              </div>
              <div className={styles.body}>
                <div className={styles.identity}>
                  <p className={styles.city}>{cityLabel(hotel)}</p>
                  <h3 className={styles.name}>{hotel.name}</h3>
                  <HotelRating hotelId={hotel.hotelId} locale={locale} />
                </div>
                <div className={styles.observedRate} data-bosalgo-public-rate={comparison ? undefined : ''}>
                  {stayDates&&<p className={styles.comparisonDate}>{date.formatRange(...stayDates)} · {nightText} · {rate.adults} {t.adults}{rate.childrenAges.length>0?' · '+rate.childrenAges.length+' '+t.children:''} · {roomText}</p>}
                  {manualComparisons.length>0&&<div className={styles.competitorList}>{manualComparisons.map(offer=><div key={offer.source} className={styles.competitorRow}><span className={styles.competitorBrand}><img src={competitorLogos[offer.source]} alt={competitorNames[offer.source]} referrerPolicy="no-referrer" loading="lazy" onError={e=>{e.currentTarget.hidden=true;const fallback=e.currentTarget.nextElementSibling as HTMLElement|null;if(fallback)fallback.hidden=false;}}/><span hidden>{competitorNames[offer.source]}</span></span><bdi>{money(Math.round(offer.totalMinor/nights),rate.currency)} <small>{labels.nightly}</small></bdi></div>)}</div>}
                  <p className={styles.ourRate}>Bosphoras · {comparisonLabels.our}</p>
                  <p className={styles.nightly}>
                    <strong className={styles.price}>
                      <span className="sr-only">{currencyCopy.after} </span><bdi>{nightlyPrice}</bdi>
                    </strong>
                    <span style={{ whiteSpace: 'nowrap' }}>{labels.nightly}</span>
                  </p>
                  <p className={styles.stayTotal}>{t.total} · <bdi>{money(stayTotal, rate.currency)}</bdi></p>
                  {manualComparisons.length>0&&<p className={styles.comparisonDate}>{comparisonLabels.observed} <time dateTime={rate.checkedAt}>{date.format(new Date(rate.checkedAt))}</time></p>}
                </div>
                <OfferInformation title={t.conditions} hotel={hotel.name} locale={locale}>
                    {rate && stayDates && stayTotal !== undefined && (
                      <>
                        <p>{date.formatRange(...stayDates)} · {nightText} · {roomText} · {rate.adults} {t.adults}
                          {rate.childrenAges.length > 0 && ` · ${rate.childrenAges.length} ${t.children} (${rate.childrenAges.join(', ')})`}
                        </p>
                        {observation?.occupancies&&observation.occupancies.length>1&&observation.occupancies.map((r,i)=><p key={i}>{summary.room} {i+1} · {r.adults} {t.adults}{r.children.length>0?' · '+r.children.length+' '+t.children+' ('+r.children.join(', ')+')':''}</p>)}
                        {(rate.room||board)&&<p>{[rate.room,board].filter(Boolean).join(' · ')}</p>}
                        <p><strong>{t.total} · Bosphoras</strong> <bdi>{money(stayTotal, rate.currency)}</bdi></p>
                        {comparison ? (
                          <>
                            {comparison.competitors.map(offer => (
                              <p key={offer.source}>{sourceNames[offer.source]} · <bdi>{money(offer.totalMinor, comparison.currency)}</bdi></p>
                            ))}
                            {comparison.savingMinor > 0 && <p className={styles.saving}>{t.saving} <bdi>{money(comparison.savingMinor, comparison.currency)}</bdi></p>}
                            <p>{t.taxes}</p>
                            <p>{comparison.refundable ? t.refundable : t.nonrefundable}</p>
                            {comparison.cancellation.penalties.map(penalty => (
                              <p key={penalty.from}>{penalty.from} · <bdi>{money(penalty.amountMinor, comparison.currency)}</bdi></p>
                            ))}
                            <p>{t.payment} · {comparison.paymentTerms}</p>
                            <p>{t.market} · {comparison.market} / {comparison.nationality}</p>
                          </>
                        ) : (
                          <>
                            {!observation?.manual&&<p>{copy.fees}</p>}
                            {observation?.freeCancellationBefore&&Date.parse(observation.freeCancellationBefore)>Date.now()?<p>{copy.freeBefore} {date.format(new Date(observation.freeCancellationBefore))}</p>:!observation?.manual?<p>{t.nonrefundable}</p>:null}
                            {!exchange && <p>{copy.confirm}</p>}
                          </>
                        )}
                        {manualComparisons.length>0&&<><p>{comparisonLabels.notice}</p>{manualComparisons.map(offer=><p key={offer.source}>{competitorNames[offer.source]} · {t.total} <bdi>{money(offer.totalMinor,rate.currency)}</bdi></p>)}</>}
                        {exchange && <p>{currencyCopy.conversion} <time dateTime={exchange.updatedAt}>{date.format(new Date(exchange.updatedAt))}</time>. {copy.confirm}</p>}
                        {locked&&promotion?.lockedUntil&&<p>{priceLockCopy[locale]} <time dateTime={promotion.lockedUntil}>{new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Istanbul'}).format(new Date(promotion.lockedUntil))}</time> (UTC+3)</p>}
                        {observation?.conditions && <p>{observation.conditions}</p>}
                        <p>{manualComparisons.length>0?comparisonLabels.observed:copy.observed} <time dateTime={rate.checkedAt}>{date.format(new Date(rate.checkedAt))}</time></p>
                      </>
                    )}
                </OfferInformation>
                <a className={styles.action} href={bosAlgoBookingHref(hotel.hotelId, locale, rate, currency)} aria-label={`${t.action} · ${hotel.name}`} onClick={()=>trackConversion("bosalgo_select_click",{service_id:"hotels",hotel_id:hotel.hotelId,language:locale})}>
                  <span>{t.action}</span><span aria-hidden="true">{locale === 'ar' ? '←' : '→'}</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
      {orderedHotels.length > visibleCount && (
        <div className={styles.moreRow}>
          <button type="button" className={styles.moreButton} aria-controls={gridId} onClick={() => setExtraPages(pages => pages + 1)}>
            {t.moreHotels}<ChevronDown size={18} aria-hidden="true" />
          </button>
        </div>
      )}
      <p className={styles.attribution}><a href={creditsHref}>{currencyCopy.credits}</a> · <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates By Exchange Rate API</a></p>
    </section>
  );
}
