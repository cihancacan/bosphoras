import { travelLocaleCodes, type TravelLocale } from './i18n';
import { validHotelCurrency } from './hotelEngineCurrencies';
import {parseHotelMapArea,setHotelMapArea,type HotelMapArea} from './hotelEngineMap';
import type { SearchRoom } from './nuiteeWidgetOccupancy';
export const validHotelId = (id: string) => /^lp[a-zA-Z0-9]{1,40}$/.test(id);
export type Stay = {locale:TravelLocale; checkin:string; checkout:string; rooms:SearchRoom[]; hotelId:string; placeId:string; name:string; kind:string; currency:string; mapArea?:HotelMapArea};
export function parseStay(q: URLSearchParams): Stay | null {
  const get=(k:string)=>q.get(k)||'';
  const locale=get('language') as TravelLocale, checkin=get('checkin'),checkout=get('checkout'), hotelId=get('hotelId'),placeId=get('placeId'),name=get('name'),kind=get('kind'),currency=get('currency')||'EUR';
  const mapArea=parseHotelMapArea(q);if(mapArea===null)return null;
  const day=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  if(!travelLocaleCodes.includes(locale)||!day(checkin)||!day(checkout)||checkin<new Date().toISOString().slice(0,10)||checkout<=checkin||(Date.parse(checkout)-Date.parse(checkin))/86400000>30||!validHotelCurrency(currency))return null;
  if((hotelId&&!validHotelId(hotelId))||(placeId&&!/^[a-zA-Z0-9_-]{1,255}$/.test(placeId))||(!hotelId&&!mapArea&&(!placeId||!name.trim()))||name.length>200||/[\u0000-\u001f\u007f]/.test(name)||!['','hotel','place'].includes(kind))return null;
  let rooms:SearchRoom[];
  const rawRooms=get('occupancies');if(rawRooms.length>4096)return null;
  try{rooms=JSON.parse(rawRooms);}catch{return null;}
  if(!Array.isArray(rooms)||rooms.length<1||rooms.length>6||rooms.some(r=>!r||!Number.isInteger(r.adults)||r.adults<1||r.adults>12||!Array.isArray(r.children)||r.children.length>6||r.children.some(a=>!Number.isInteger(a)||a<0||a>17))||rooms.reduce((n,r)=>n+r.adults,0)>12)return null;
  return {locale,checkin,checkout,rooms:rooms.map(r=>({adults:r.adults,children:r.children})),hotelId,placeId,name,kind,currency,...(mapArea?{mapArea}:{})};
}
export function stayQuery(s:Stay) {const q=new URLSearchParams({language:s.locale,checkin:s.checkin,checkout:s.checkout,occupancies:JSON.stringify(s.rooms),currency:s.currency,...(s.placeId?{placeId:s.placeId}:{}),...(s.name?{name:s.name}:{}),...(s.kind?{kind:s.kind}:{}),...(s.hotelId?{hotelId:s.hotelId}:{})});return s.mapArea?setHotelMapArea(q,s.mapArea):q;}

