import type {TravelLocale} from '@/lib/travel/i18n';
import {clubTravelWords} from './clubTravelWords';
const confirmation:Record<TravelLocale,string>={fr:'À confirmer avant réservation',en:'To be confirmed before booking',tr:'Rezervasyon öncesi doğrulanır',de:'Vor Buchung zu bestätigen',es:'Por confirmar antes de reservar',it:'Da confermare prima di prenotare',pt:'A confirmar antes da reserva',ru:'Уточняется перед бронированием',ar:'يُؤكد قبل الحجز',zh:'预订前确认'};
 // Only pass a Club amount that has already been approved for this audience server-side.
export function HotelPriceBlock({locale,currency,publicAmount,clubAmount=null,indicative=false}:{locale:TravelLocale;currency:string;publicAmount:number;clubAmount?:number|null;indicative?:boolean}){
 const w=clubTravelWords[locale];
 const money=(amount:number)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(amount);
 const showClub=clubAmount!==null&&Number.isFinite(clubAmount)&&clubAmount>0&&clubAmount<publicAmount;
 return <div data-hotel-price-block className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
  <div className="flex flex-wrap items-baseline justify-between gap-x-2"><span className="text-xs font-medium text-[#536575]">{w[0]}</span><strong className="ms-auto text-lg font-semibold tabular-nums text-[#183341]">{money(publicAmount)}</strong></div>
  {showClub&&<div data-club-price className="flex flex-wrap items-baseline justify-between gap-x-2 rounded-lg bg-[#FFF2F6] px-2 py-2 text-[#9E0B43]"><span className="text-xs font-semibold">{w[1]}</span><strong className="ms-auto text-2xl font-bold tabular-nums">{money(clubAmount!)}</strong>{indicative&&<p className="w-full text-xs font-medium">{confirmation[locale]}</p>}</div>}
 </div>;
}

