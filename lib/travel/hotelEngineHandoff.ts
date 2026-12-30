import {NUITEE_WHITE_LABEL_ORIGIN,getNuiteeProviderLocale} from './nuiteeWhiteLabel';
import {validHotelId,type Stay} from './hotelEngineStay';
/** Official hotel detail fallback, not checkout and not a prebook. Only call with an ID returned by the catalogue for the current search. */
export function hotelDetailFallback(s:Stay,id:string,nationality:string,boardCodes:readonly string[]=[]):string|null{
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
 // Only apply a documented filter when all rooms have the same explicit meal plan.
 // This is not an offer-specific checkout: no price or room selection is guaranteed.
 if(boardCodes.length===s.rooms.length&&boardCodes.length>0&&boardCodes.every(c=>c===boardCodes[0])){
  const filters:Record<string,string>={BI:'needBreakfast',HB:'needHalfBoard',FB:'needFullBoard',AI:'needAllInclusive',DI:'needDinnerIncluded',LI:'needLunchIncluded'};
  const filter=filters[boardCodes[0]];if(filter)q.set(filter,'1');
 }
 return u.href;
}

/** Only pass the exact supplier offer selected by the guest. The hosted
 * checkout revalidates the rate. Never pass a simulated discount or an SSP. */
export function hotelOfferCheckout(s:Stay,offer:{id:string;referenceOnly:boolean;currency:string;roomNames:string[]}):string|null{
 if(offer.referenceOnly||!offer.id||offer.id.length>=12000||/\s/.test(offer.id)
    ||offer.currency!==s.currency||offer.roomNames.length!==s.rooms.length)return null;
 const u=new URL('/booking',NUITEE_WHITE_LABEL_ORIGIN);
 if(u.origin!=='https://booking.bosphoras.com')return null;
 u.searchParams.set('offerId',offer.id);
 u.searchParams.set('language',getNuiteeProviderLocale(s.locale));
 u.searchParams.set('currency',s.currency);
 u.searchParams.set('clientReference','bosphoras_search');
 return u.href;
}
