import type {TravelLocale} from '@/lib/travel/i18n';
import {listingStatusWords} from './hotelListingWords';
import styles from './HotelResultLayout.module.css';
import {clubTravelWords} from './clubTravelWords';
const confirmation:Record<TravelLocale,string>={fr:'À confirmer avant réservation',en:'To be confirmed before booking',tr:'Rezervasyon öncesi doğrulanır',de:'Vor Buchung zu bestätigen',es:'Por confirmar antes de reservar',it:'Da confermare prima di prenotare',pt:'A confirmar antes da reserva',ru:'Уточняется перед бронированием',ar:'يُؤكد قبل الحجز',zh:'预订前确认'};
const savingWords:Record<TravelLocale,string>={fr:'Économie estimée',en:'Estimated saving',tr:'Tahmini tasarruf',de:'Geschätzte Ersparnis',es:'Ahorro estimado',it:'Risparmio stimato',pt:'Poupança estimada',ru:'Расчётная экономия',ar:'التوفير التقديري',zh:'预计节省'};
 // Only pass a Club amount that has already been approved for this audience server-side.
export function HotelPriceBlock({locale,currency,publicAmount,clubAmount=null,indicative=false,nights,clubPending=false,publicLabel,showSavings=false}:{locale:TravelLocale;currency:string;publicAmount:number;clubAmount?:number|null;indicative?:boolean;nights?:number;clubPending?:boolean;publicLabel?:string;showSavings?:boolean}){
 const w=clubTravelWords[locale];
 const money=(amount:number)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(amount);
 const showClub=clubAmount!==null&&Number.isFinite(clubAmount)&&clubAmount>0&&clubAmount<publicAmount;
 return <div data-hotel-price-block className={styles.priceStack}>
 <div className={styles.publicPrice}><span>{publicLabel||w[0]}</span><strong>{money(publicAmount)}</strong>{nights&&nights>0&&<small>{money(publicAmount/nights)} {listingStatusWords[locale][6]}</small>}</div>
 {showClub&&<div data-club-price className={styles.clubPrice}><span>{w[1]}</span><strong>{money(clubAmount!)}</strong>{nights&&nights>0&&<small>{money(clubAmount!/nights)} {listingStatusWords[locale][6]}</small>}{showSavings&&indicative&&<small className="font-semibold">{savingWords[locale]} : {money(publicAmount-clubAmount!)}</small>}{indicative&&<small>{confirmation[locale]}</small>}</div>}
 {!showClub&&clubPending&&<div data-club-price-pending className={styles.clubPrice}><span>{w[1]}</span><small>{confirmation[locale]}</small></div>}
 </div>;
}
