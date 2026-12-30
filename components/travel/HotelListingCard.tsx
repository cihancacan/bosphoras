"use client";
import type {ReactNode} from 'react';
import type {FilterItem} from './HotelResultFilters';
import type {ListingRate} from '@/lib/travel/hotelEngineListing';
import type {TravelLocale} from '@/lib/travel/i18n';
import {HotelNavigationLink} from './HotelSearchProgress';
import {HotelPhotoCarousel} from './HotelEnginePhotos';
import {HotelStars,HotelRating,AmenityIcon,BoardIcon} from './HotelVisuals';
import {hotelUxWords} from './hotelUxWords';
import {hotelCatalogueWords} from './hotelCatalogueWords';
import {hotelReferencePriceWords} from './hotelReferencePriceWords';
import {hotelTermsWords} from './hotelTermsWords';
import {hotelSelectionWords} from './hotelSelectionWords';
import {hotelDistanceWords} from './hotelDistanceWords';
import {boardLabel} from './hotelOfferWords';
import {MapPin,LoaderCircle,RefreshCw,ShieldCheck,ShieldX,CreditCard,Info,ChevronRight} from 'lucide-react';
import {hotelCardFacts,hotelCardHeading,hotelRatingRemark} from './hotelCardFacts';
import styles from './HotelResultLayout.module.css';
import {listingStatusWords} from './hotelListingWords';
export function ListingPrice({rate,locale,currency,nights,status,retry,showConditions=true,compact=false}:{rate?:ListingRate;locale:TravelLocale;currency:string;nights:number;status?:string;retry?:()=>void;showConditions?:boolean;compact?:boolean}){
 const w=listingStatusWords[locale],terms=hotelTermsWords[locale],ref=hotelReferencePriceWords[locale],ux=hotelUxWords(locale);
 const money=(amount:number)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(amount);
 if(!rate)return <div className={styles.rateStatus}>{!status||status==='loading'?<><LoaderCircle size={16} className="shrink-0 motion-safe:animate-spin"/>{w[2]}</>:<><Info size={16} className="shrink-0"/><span>{status==='error'?hotelCatalogueWords[locale][2]:w[9]}</span>{retry&&<button type="button" className={styles.retryPrice} onClick={retry} aria-label={w[8]}><RefreshCw size={16}/><span>{w[8]}</span></button>}</>}</div>;
 return <div className={styles.priceStack+(compact?' '+styles.compactPriceStack:'')} data-has-club={rate.clubAmount!==null||undefined}>
  <div className={styles.publicPrice}><span>{rate.reference?ref[0]:w[4]}</span><strong>{rate.reference?'≈ ':''}{money(rate.amount)}</strong><small>{money(rate.amount/nights)} {w[6]}</small></div>
  {rate.clubAmount!==null&&<div className={styles.clubPrice}><span>{w[5]}</span><strong>{money(rate.clubAmount)}</strong><small>{money(rate.clubAmount/nights)} {w[6]}</small>{rate.clubIndicative&&<small>{w[10]}</small>}</div>}
  <small className={styles.priceCondition}>{rate.reference?ref[1]:rate.feesUnknown?terms[4]:w[11]}</small>
  {showConditions&&!rate.reference&&rate.board&&<span className={styles.condition}><BoardIcon code={rate.board} size={14}/>{boardLabel(locale,rate.board,rate.boardName)}</span>}
  {showConditions&&!rate.reference&&(rate.refundable||rate.nonRefundable)&&<span className={styles.condition} data-positive={rate.refundable}><ShieldCheck size={14}/>{rate.refundable?terms[0]:terms[1]}</span>}
 </div>;
}
export function HotelCardRating({rating,count,locale,belowPhoto=false}:{rating?:number|null;count?:number|null;locale:TravelLocale;belowPhoto?:boolean}){
 const remark=hotelRatingRemark(rating,locale);
 if(rating==null)return null;
 return <div className={styles.ratingSummary+(belowPhoto?' '+styles.mediaRating:'')} data-hotel-card-rating><HotelRating rating={rating} count={count} locale={locale}/>{remark&&<span className={styles.ratingRemark}>{remark}</span>}</div>;
}
export function HotelCardOfferNotes({rate,locale,compact=false}:{rate?:ListingRate;locale:TravelLocale;compact?:boolean}){
 const facts=hotelCardFacts(rate,locale);
 const className=compact ? styles.offerHighlights+' '+styles.compactOfferHighlights : styles.offerHighlights;
 return (
  <div className={className} data-hotel-card-facts="true">
   {!compact && <p className={styles.offerTitle}>{hotelCardHeading(locale)}</p>}
   {facts.map((fact) => {
    let icon:ReactNode;
    if(fact.kind === 'board'){
     icon=<BoardIcon code={fact.code || ''} size={16}/>;
    }else if(fact.kind === 'payment'){
     icon=<CreditCard size={16} aria-hidden="true"/>;
    }else if(fact.kind === 'cancellation'){
     icon=fact.tone === 'restricted' ? <ShieldX size={16} aria-hidden="true"/> : <ShieldCheck size={16} aria-hidden="true"/>;
    }else{
     icon=<Info size={16} aria-hidden="true"/>;
    }
    return (
     <span className={styles.offerFact} data-tone={fact.tone} key={fact.kind}>
      {icon}<span>{fact.text}</span>
     </span>
    );
   })}
  </div>
 );
}
export function HotelListingCard({item,rate,locale,currency,nights,pinned,compact=false,highlighted=false,retry,notice,clubPanel}:{item:FilterItem;rate?:ListingRate;locale:TravelLocale;currency:string;nights:number;pinned:boolean;compact?:boolean;highlighted?:boolean;retry?:()=>void;notice?:ReactNode;clubPanel?:ReactNode}){
 const w=listingStatusWords[locale];
 const remark=compact ? hotelRatingRemark(item.rating,locale) : "";
 const photo=<HotelPhotoCarousel photos={item.photos} name={item.name} locale={locale} eager={pinned} priority={pinned} className={styles.resultPhoto}/>;
 return <article data-hotel-result-card data-compact={compact||undefined} data-exact-hotel={pinned||undefined} className={styles.resultCard+(pinned?' '+styles.pinnedCard:'')+(highlighted?' '+styles.highlighted:'')}>
  {compact?<div className={styles.compactMedia}>{photo}<HotelRating rating={item.rating} count={item.reviewCount} locale={locale}/></div>:<div className={styles.listMedia}>{photo}<HotelCardRating rating={item.rating} count={item.reviewCount} locale={locale} belowPhoto/></div>}
  <div className={styles.resultDetails}>
   {pinned&&<span className={styles.exact}>{hotelSelectionWords[locale][0]}</span>}
   <HotelNavigationLink locale={locale} kind="hotel" href={item.href} className={styles.hotelName}><h2>{item.name}</h2></HotelNavigationLink>
   {compact ? <div className={styles.classification}><HotelStars stars={item.stars} locale={locale}/>{remark && <span className={styles.ratingRemark}>{remark}</span>}</div> : <HotelStars stars={item.stars} locale={locale}/>}
   <p className={styles.address} title={[item.address,item.city].filter(Boolean).join(" · ")}><MapPin size={15} aria-hidden="true"/><span>{[item.address,item.city].filter(Boolean).join(' · ')}</span></p>
   {item.distance!==null&&<p data-map-distance className="text-xs text-[#64748b]">{new Intl.NumberFormat(locale,{maximumFractionDigits:1,style:'unit',unit:'kilometer'}).format(item.distance)} · {hotelDistanceWords[locale][2]}</p>}
   {!compact&&<HotelCardRating rating={item.rating} count={item.reviewCount} locale={locale}/>}
   {item.amenities.length>0&&<div data-map-amenities className={styles.amenities}>{item.amenities.slice(0,3).map(a=><span key={a}><AmenityIcon name={a} size={15}/>{a}</span>)}</div>}
   <HotelCardOfferNotes rate={rate} locale={locale} compact={compact}/>
  </div>
  <div className={styles.resultPrice}>{notice}<ListingPrice locale={locale} currency={currency} nights={nights} rate={rate} status={item.status} retry={retry} showConditions={false} compact={compact}/><HotelNavigationLink locale={locale} kind="hotel" href={item.href} className={styles.roomButton}>{w[7]}<ChevronRight size={17}/></HotelNavigationLink>{clubPanel}</div>
 </article>;
}
