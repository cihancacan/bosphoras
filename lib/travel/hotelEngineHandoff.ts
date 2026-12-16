import {NUITEE_WHITE_LABEL_ORIGIN,getNuiteeProviderLocale} from './nuiteeWhiteLabel';
import {validHotelId,type Stay} from './hotelEngineStay';
/** Official hotel detail fallback, not checkout and not a prebook. Only call with an ID returned by the catalogue for the current search. */
export function hotelDetailFallback(s:Stay,id:string,nationality:string):string|null{
 if(!validHotelId(id))return null;
 const u=new URL('/hotels/'+id,NUITEE_WHITE_LABEL_ORIGIN);
 if(u.protocol!=='https:'||u.origin!=='https://booking.bosphoras.com')return null;
 const q=u.searchParams;
 q.set('checkin',s.checkin);q.set('checkout',s.checkout);
 if(/^[a-zA-Z0-9_-]{1,255}$/.test(s.placeId))q.set('placeId',s.placeId);
 q.set('rooms',String(s.rooms.length));q.set('adults',String(s.rooms.reduce((sum,r)=>sum+r.adults,0)));
 q.set('occupancies',btoa(JSON.stringify(s.rooms.map(r=>({adults:r.adults,children:r.children})))));
 q.set('language',getNuiteeProviderLocale(s.locale));q.set('currency',s.currency);q.set('clientReference','bosphoras_search');
 if(/^[A-Z]{2}$/.test(nationality))q.set('nationality',nationality);
 return u.href;
}
