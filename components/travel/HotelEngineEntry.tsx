import { clubUiFixtureEnabled } from '@/lib/travel/clubPriceDisplay';
import { HotelEngineHeader } from './HotelEngineHeader';
import { HotelReservationSearch } from './HotelReservationSearch';
import { NuiteeBookingSupport } from './NuiteeBookingSupport';
import { hotelUxWords } from './hotelUxWords';
import {getNuiteeSearchConnection} from '@/lib/travel/nuiteeLaunch';
import {NUITEE_WHITE_LABEL_ORIGIN} from '@/lib/travel/nuiteeWhiteLabel';
import {parseStay,validHotelId} from '@/lib/travel/hotelEngineStay';
import {validHotelCurrency} from '@/lib/travel/hotelEngineCurrencies';
import {travelLocaleCodes,type TravelLocale} from '@/lib/travel/i18n';
import type {HotelSearchInitial,Prediction} from './CompactHotelSearch';
type Params=Record<string,string|string[]|undefined>;
/** Preview form for direct/expired links. Never send incomplete or expired stays to suppliers. */
export function HotelEngineEntry({searchParams,defaultLocale='fr'}:{searchParams:Params;defaultLocale?:TravelLocale}){
 const q=new URLSearchParams();for(const [k,v] of Object.entries(searchParams))if(typeof v==='string')q.set(k,v);
 const locale=travelLocaleCodes.includes(q.get('language') as TravelLocale)?q.get('language') as TravelLocale:defaultLocale;
 const currency=validHotelCurrency(q.get('currency')||'')?q.get('currency')!:'EUR';
 const nationality=/^[A-Z]{2}$/.test(q.get('nationality')||'')?q.get('nationality')!:'';
 const w=hotelUxWords(locale),connection=getNuiteeSearchConnection();
 const dates=(n:number)=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
 const repaired=new URLSearchParams(q);repaired.set('language',locale);repaired.set('currency',currency);repaired.set('checkin',dates(3));repaired.set('checkout',dates(4));
 const old=parseStay(repaired);
 let place:Prediction|undefined;
 if(old&&!old.mapArea){place={place_id:old.placeId||old.hotelId,hotelId:old.hotelId||undefined,description:old.hotelId?(connection?.hotels?.find(h=>h.hotelId===old.hotelId)?.name||old.name||old.hotelId):old.name,types:old.kind==='hotel'||old.hotelId?['lodging']:['locality']};}
 const hotel=q.get('hotel');if(hotel&&validHotelId(hotel)){const match=connection?.hotels?.find(h=>h.hotelId===hotel);if(match)place={place_id:match.hotelId,hotelId:match.hotelId,description:match.name,types:['lodging']};}
 const dest=q.get('destination');if(!place&&dest){const match=connection?.destinations.find(d=>d.key===dest);if(match)place={place_id:match.placeId,description:match.displayName,types:['locality']};}
 const initial:HotelSearchInitial|undefined=place||old?{place,checkin:old?'':dates(3),checkout:old?'':dates(4),rooms:old?.rooms||[{adults:2,children:[]}]}:undefined;
 return <div lang={locale} dir={locale==='ar'?'rtl':'ltr'} data-hotel-engine-shell className="min-h-screen bg-[#f5f7f8] text-[#183341] pb-24 lg:pb-0"><HotelEngineHeader locale={locale} currency={currency}/><main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10"><h1 className="mb-4 text-2xl font-bold sm:text-3xl">{w.searchHotel}</h1>
  <div className="rounded-xl border border-[#dce6e9] bg-white p-4 sm:p-6"><HotelReservationSearch compact previewClubSimulation={clubUiFixtureEnabled(process.env)&&q.get('clubPreview')!=='0'} locale={locale} origin={NUITEE_WHITE_LABEL_ORIGIN} initialUrl={null} initial={initial} previewCurrency={currency} previewNationality={nationality} previewAreaContext={old?.mapArea?q.toString():''} previewAreaLabel={old?.mapArea?w.map:''}/></div>
  <div id="hotel-support" className="mt-8"><NuiteeBookingSupport locale={locale}/></div>
 </main></div>;
}

