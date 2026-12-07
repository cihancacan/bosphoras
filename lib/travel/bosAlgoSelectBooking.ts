import type {TravelLocale} from './i18n';
type BookingStay = { hotelId: string; checkin: string; checkout: string; currency: string; adults: number; childrenAges: number[] };
/** Same supplier hotel route and occupancy encoding as the existing white-label handoff. */
export function bosAlgoBookingHref(hotelId:string|null,locale:TravelLocale,quote?:BookingStay,displayCurrency?:string):string {
 const url=new URL(hotelId?`/hotels/${hotelId}`:'/','https://booking.bosphoras.com');
 url.searchParams.set('language',locale);url.searchParams.set('currency',displayCurrency||quote?.currency||'EUR');
 url.searchParams.set('clientReference','bosphoras_bosalgo_select');
 if(quote&&hotelId===quote.hotelId){
  url.searchParams.set('checkin',quote.checkin);url.searchParams.set('checkout',quote.checkout);
  url.searchParams.set('rooms','1');url.searchParams.set('adults',String(quote.adults));
  url.searchParams.set('children',quote.childrenAges.join(','));
  url.searchParams.set('occupancies',btoa(JSON.stringify([{adults:quote.adults,children:quote.childrenAges}])));
 }
 return url.toString();
}
