import {clubProof} from './clubHotelQuote';
import { publicClubTarget } from './clubPriceDisplay';
import {uniqueHotelPhotos} from './hotelEngineContent';
import { hotelScore } from './hotelEngineScores';
import { displayHotelPrice } from './hotelEnginePrice';
import type { Stay } from './hotelEngineStay';
import { validHotelId } from './hotelEngineStay';
import {curateFacilities,type RateSupplierFilters} from './hotelEngineFacets';
type Obj = Record<string,any>;
export type Hotel = {id:string;name:string;address:string;city:string;country:string;stars:number|null;rating:number|null;photos:string[];rooms:Obj[];description:string;amenities:string[];reviewCount:number|null;latitude:number|null;longitude:number|null};
export type Offer = {clubProof?:string;id:string;roomNames:string[];board:string[];boardCodes:string[];paymentTypes:string[];mappedIds:string[];amount:number;referenceOnly:boolean;referenceCancellation?:string[];currency:string;clubTarget:number|null;feesKnown:boolean;fees:{amount:number;currency:string;description:string}[];cancellation:{tag:string;policies:Obj[]}[]};
const arr=(v:unknown):any[]=>Array.isArray(v)?v:[];
const str=(v:unknown)=>typeof v==='string'?v.slice(0,12000):'';
const currencyValue=(v:unknown,currency:string)=>{const rows=Array.isArray(v)?v:[v];return rows.find(r=>r&&typeof r.amount==='number'&&Number.isFinite(r.amount)&&String(r.currency).toUpperCase()===currency);};
export function photo(v:unknown):string|null {
  if(typeof v!=='string')return null;
  try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u.href:null;}catch{return null;}
}
function coord(v:unknown,max:number):number|null{return typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=max?v:null;}
function normalize(row:Obj):Hotel|null {
 if(!row||!validHotelId(str(row.id||row.hotelId))||!str(row.name))return null;
 const photos=[photo(row.main_photo),photo(row.mainPhoto),...arr(row.hotelImages||row.images).map(v=>photo(typeof v==='string'?v:v?.url||v?.imageUrl||v?.image||v?.failoverPhoto))].filter((v):v is string=>!!v);
 const amenities=[...new Set(arr(row.hotelFacilities||row.facilities||row.amenities).map(a=>str(typeof a==='string'?a:a?.name||a?.facilityName)).filter(Boolean))].slice(0,48);
 const reviewCount=typeof row.reviewCount==='number'&&Number.isInteger(row.reviewCount)&&row.reviewCount>=0?row.reviewCount:typeof row.reviewsCount==='number'&&Number.isInteger(row.reviewsCount)&&row.reviewsCount>=0?row.reviewsCount:null;
 const latitude=coord(row.latitude??row.location?.latitude,90),longitude=coord(row.longitude??row.location?.longitude,180);
 return {latitude,longitude,amenities,reviewCount,id:str(row.id||row.hotelId),name:str(row.name),address:str(row.address),city:str(row.city),country:str(row.country||row.countryCode),stars:hotelScore(row.stars,5)??hotelScore(row.starRating,5),rating:hotelScore(row.rating,10),photos:uniqueHotelPhotos(photos.length?photos:[photo(row.thumbnail)].filter((v):v is string=>!!v)).slice(0,20),rooms:arr(row.rooms),description:str(row.hotelDescription||row.description)};
}
// In-flight deduplication only: never cache completed prices, offer IDs or availability.
const inFlight=new Map<string,Promise<Obj>>();
const MAX_IN_FLIGHT=12;
async function request(path:string,params:Record<string,string>,body?:Obj):Promise<Obj> {
 const key=process.env.NUITEE_API_KEY;
 if(!key)throw Error('missing-key');
 if(!['/data/hotel','/data/hotels','/hotels/rates','/data/facilities'].includes(path))throw Error('path');
 const url=new URL('https://api.liteapi.travel/v3.0'+path);
 Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));url.searchParams.sort();
 // Key is held only until the request settles, never logged or stored externally.
 const serialized=body?JSON.stringify(body):'';
 const fingerprint=url.toString()+'|'+serialized;
 const existing=inFlight.get(fingerprint);if(existing)return existing;
 if(inFlight.size>=MAX_IN_FLIGHT)throw Error('supplier-busy');
 const started=Date.now();
 const pending=(async()=>{
  let status=0;
  try{
   const response=await fetch(url,{method:body?'POST':'GET',headers:{'X-API-Key':key,accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:serialized}:{}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
   status=response.status;if(!response.ok)throw Error('supplier');
   const data=await response.json();if(!data||typeof data!=='object'||Array.isArray(data))throw Error('supplier');
   return data as Obj;
  }finally{
   console.info('[hotel-engine-preview] supplier timing',JSON.stringify({endpoint:path,status,durationMs:Date.now()-started}));
  }
 })();
 inFlight.set(fingerprint,pending);
 try{return await pending;}finally{if(inFlight.get(fingerprint)===pending)inFlight.delete(fingerprint);}
}
// Descriptive vocabulary only (never cache offers, prices or availability).
let facilityDictionary:{data:unknown;until:number}|null=null;
export async function hotelFacilityFacets(locale:string){
 if(!facilityDictionary||facilityDictionary.until<Date.now()){
  const p=await request('/data/facilities',{});
  if(!Array.isArray(p.data))throw Error('facilities');
  facilityDictionary={data:p.data,until:Date.now()+24*60*60*1000};
 }
 return curateFacilities(facilityDictionary.data,locale);
}
export const HOTEL_PAGE_SIZE=40;
export type CataloguePage={hotels:Hotel[];hasMore:boolean;received:number;place?:{latitude:number|null;longitude:number|null}};
async function listHotels(s:Stay,offset:number,criteria:Record<string,string>):Promise<CataloguePage>{
 if(!Number.isSafeInteger(offset)||offset<0||offset%HOTEL_PAGE_SIZE!==0)throw Error('offset');
 const p=await request('/data/hotels',{...criteria,language:s.locale,limit:String(HOTEL_PAGE_SIZE),offset:String(offset)});
 if(!Array.isArray(p.data))throw Error('supplier');
 const raw=p.data.slice(0,HOTEL_PAGE_SIZE),hotels:Hotel[]=[],seen=new Set<string>();
 for(const row of raw){const h=normalize(row);if(h&&!seen.has(h.id)){seen.add(h.id);hotels.push(h);}}
 return {hotels,hasMore:raw.length===HOTEL_PAGE_SIZE,received:raw.length,place:{latitude:coord(p.place?.location?.latitude,90),longitude:coord(p.place?.location?.longitude,180)}};
}
export async function cataloguePage(s:Stay,offset=0,filters:Record<string,string>={}):Promise<CataloguePage>{
 if(s.hotelId){const p=await request('/data/hotel',{hotelId:s.hotelId,language:s.locale});const h=normalize(p.data);if(!h||h.id!==s.hotelId)throw Error('identity');return {hotels:[h],hasMore:false,received:1};}
 return listHotels(s,offset,{placeId:s.placeId,...(s.kind==='hotel'?{hotelName:s.name.split(',')[0].trim().slice(0,120)}:{}),...filters});
}
/** Selected hotel remains visible even when rates are unavailable. Alternatives are separate supplier catalogue results. */
export async function hotelSearchPage(s:Stay,offset=0,filters:Record<string,string>={}):Promise<CataloguePage&{selectedId:string;areaError:boolean}>{
 if(s.mapArea){const a=s.mapArea;return {...await listHotels(s,offset,{latitude:String(a.lat),longitude:String(a.lng),radius:String(a.radius),...filters}),selectedId:'',areaError:false};}
 if(!s.hotelId&&s.kind!=='hotel')return {...await cataloguePage(s,offset,filters),selectedId:'',areaError:false};
 const match=await cataloguePage(s,0);
 const selected=s.hotelId?match.hotels[0]:exactHotel(match.hotels,s.name);
 const selectedCoordinates=selected&&selected.latitude!==null&&selected.longitude!==null&&!(selected.latitude===0&&selected.longitude===0);
 const placeCoordinates=match.place&&match.place.latitude!==null&&match.place.longitude!==null&&!(match.place.latitude===0&&match.place.longitude===0);
 const latitude=selectedCoordinates?selected!.latitude:placeCoordinates?match.place!.latitude:null;
 const longitude=selectedCoordinates?selected!.longitude:placeCoordinates?match.place!.longitude:null;
 let criteria:Record<string,string>|null=null;
 if(latitude!==null&&longitude!==null)criteria={latitude:String(latitude),longitude:String(longitude),radius:'5000'};
 else if(selected?.city&&/^[A-Za-z]{2}$/.test(selected.country))criteria={cityName:selected.city,countryCode:selected.country.toUpperCase()};
 else if(s.placeId)criteria={placeId:s.placeId};
 const filtered=Object.keys(filters).length>0;
 if(!criteria)return filtered?{hotels:[],hasMore:false,received:0,selectedId:'',areaError:false}:{...match,selectedId:selected?.id||'',areaError:false};
 try{
  const nearby=await listHotels(s,offset,{...criteria,...filters});
  if(filtered)return {...nearby,selectedId:nearby.hotels.some(h=>h.id===selected?.id)?selected!.id:'',areaError:false};
  // Uncertain identities stay as explicit suggestions, not as a fabricated exact match.
  const exact=selected||(offset===0?exactHotel(nearby.hotels,s.name):null);
  const hotels=exact?[exact,...nearby.hotels.filter(h=>h.id!==exact.id)]:offset===0&&!nearby.hotels.length?match.hotels:nearby.hotels;
  return {...nearby,hotels,selectedId:exact?.id||'',areaError:false};
 }catch{return filtered?{hotels:[],hasMore:false,received:0,selectedId:'',areaError:true}:{...match,selectedId:selected?.id||'',areaError:true};}
}
export async function catalogue(s:Stay):Promise<Hotel[]>{return (await cataloguePage(s)).hotels;}
export function exactHotel(hotels:Hotel[],name:string) {
 const norm=(s:string)=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const canonical=(value:string)=>norm(value).replace(/^(?:hotel|the)\s+/,'').replace(/\s+hotel$/,'').trim();
 const n=canonical(name.split(',')[0]);if(!n)return null;const matches=hotels.filter(h=>canonical(h.name)===n);
 return matches.length===1?matches[0]:null;
}
export async function rates(s:Stay,ids:string[],nationality:string,detail:boolean,listingDepth=8,filters:RateSupplierFilters={}):Promise<Map<string,Offer[]>> {
 const out=new Map<string,Offer[]>();
 if(!ids.length)return out;
 ids=[...new Set(ids)];
 if(ids.length>HOTEL_PAGE_SIZE+1||ids.some(id=>!validHotelId(id))||!(/^[A-Z]{2}$/.test(nationality)))throw Error('rate-input');
 const p=await request('/hotels/rates',{}, {hotelIds:ids,checkin:s.checkin,checkout:s.checkout,currency:s.currency,guestNationality:nationality,occupancies:s.rooms.map(r=>({adults:r.adults,...(r.children.length?{children:r.children}:{})})),roomMapping:detail,maxRatesPerHotel:detail?40:Math.min(30,Math.max(5,listingDepth)),timeout:10,includeHotelData:false,...filters});
 const stats={hotels:0,raw:0,invalid:0,restricted:0,priceFloor:0,accepted:0,withPublicFloor:0,withoutPublicFloor:0,missingCurrency:0,duplicate:0,referenceDisplayed:0,floorGapUnder5Pct:0,floorGap5To20Pct:0,floorGapOver20Pct:0};
 if(!Array.isArray(p.data)){if(String(p.error?.code)==='2001')return out;throw Error('supplier');}
 for(const h of p.data) {
  if(!h||!ids.includes(h.hotelId))continue;
  stats.hotels++;
  const offers:Offer[]=[];
  for(const o of arr(h.roomTypes)) {
   if(!o||typeof o!=='object')continue;
   stats.raw++;
   const rr=arr(o.rates), total=currencyValue(o.offerRetailRate,s.currency);
   const id=str(o.offerId);const names=rr.map(r=>str(r?.name)||str(o.name));
   if(!total)stats.missingCurrency++;
   if(!id||rr.length!==s.rooms.length||names.some(n=>!n)||!total||total.amount<=0){stats.invalid++;continue;}
   if(o.rateType==='package'||o.loyaltyMembershipIdRequired||rr.some(r=>r?.rateType==='package'||r?.loyaltyMembershipIdRequired)){stats.restricted++;continue;}
   const ssp=currencyValue(o.suggestedSellingPrice,s.currency);
   const rateFloors=rr.map(r=>currencyValue(r.retailRate?.suggestedSellingPrice,s.currency));
   const floor=Math.max(ssp?.amount||0,rateFloors.every(Boolean)?rateFloors.reduce((n,r)=>n+(r?.amount||0),0):0);
   if(floor>0)stats.withPublicFloor++;else stats.withoutPublicFloor++;
   // Respect public selling floor; never override account markup or invent an adjusted offer.
   const display=displayHotelPrice(total.amount,floor);if(!display){stats.invalid++;continue;}
   if(display.referenceOnly){stats.priceFloor++;const gap=(floor-total.amount)/floor;if(gap<0.05)stats.floorGapUnder5Pct++;else if(gap<=0.20)stats.floorGap5To20Pct++;else stats.floorGapOver20Pct++;}
   const fees=rr.flatMap(r=>arr(r.retailRate?.taxesAndFees).filter(f=>f?.included===false).map(f=>({amount:typeof f.amount==='number'?f.amount:NaN,currency:str(f.currency),description:str(f.description)})));
   // Nuitée documents an explicit null as all mandatory taxes/fees included.
   // An omitted field, malformed entry or unknown external fee remains unverified.
   const feesKnown=!display.referenceOnly&&rr.every(r=>{const values=r.retailRate?.taxesAndFees;return values===null||Array.isArray(values)&&values.every((f:Obj)=>f&&typeof f.included==='boolean'&&(f.included||typeof f.amount==='number'&&Number.isFinite(f.amount)&&f.amount>=0&&f.currency===s.currency));});
   const commissions=rr.map(r=>currencyValue(r.commission,s.currency));
   const commission=commissions.every(c=>c&&c.amount>=0)?commissions.reduce((n,c)=>n+c!.amount,0):NaN;
   const feesTotal=feesKnown&&fees.every(f=>f.currency===s.currency&&Number.isFinite(f.amount)&&f.amount>=0)?fees.reduce((n,f)=>n+f.amount,0):NaN;
   const clubTarget=process.env.VERCEL_GIT_COMMIT_REF==='preview-club-ux-20261225'&&!display.referenceOnly?publicClubTarget({retail:total.amount,fees:feesTotal,floor,commission,currency:s.currency}):null;
   if(offers.some(existing=>existing.id===id)){stats.duplicate++;continue;}
   const proof=feesKnown?clubProof({hotelId:h.hotelId,checkin:s.checkin,checkout:s.checkout,currency:s.currency,guestNationality:nationality,occupancies:s.rooms.map(r=>({adults:r.adults,...(r.children.length?{children:r.children}:{})}))},o,total.amount,feesTotal,commission):undefined;
   offers.push({id,clubProof:proof,roomNames:names,board:rr.map(r=>str(r.boardName||r.boardType)),boardCodes:rr.map(r=>str(r.boardType).toUpperCase()),paymentTypes:display.referenceOnly?[]:[...new Set(arr(o.paymentTypes).filter((v):v is string=>typeof v==='string'&&['NUITEE_PAY','PROPERTY_PAY','CREDIT_CARD_SCHEDULED'].includes(v)))],mappedIds:rr.map(r=>r.mappedRoomId==null?'':String(r.mappedRoomId)),amount:display.amount,referenceOnly:display.referenceOnly,referenceCancellation:display.referenceOnly?rr.map(r=>str(r.cancellationPolicies?.refundableTag)):undefined,currency:s.currency,clubTarget,feesKnown,fees:display.referenceOnly?[]:fees,cancellation:rr.map(r=>display.referenceOnly?{tag:'',policies:[]}:{tag:str(r.cancellationPolicies?.refundableTag),policies:arr(r.cancellationPolicies?.cancelPolicyInfos)})});
   if(display.referenceOnly)stats.referenceDisplayed++;else stats.accepted++;
  }
  out.set(h.hotelId,offers.sort((a,b)=>a.amount-b.amount));
 }
 console.info('[hotel-engine-preview] rates summary',JSON.stringify(stats));
 return out;
}
export type RoomFacts={id:string;name:string;description:string;photos:string[];capacity:number|null;amenities:string[];bedNames:string[]};
function normalizeRoom(row:Obj):RoomFacts|null{
 if(!row||typeof row!=='object')return null;
 const rawId=row.id??row.roomId??row.mappedRoomId;
 const id=typeof rawId==='string'||typeof rawId==='number'?String(rawId).slice(0,100):'';
 const name=str(row.name||row.roomName).trim().slice(0,240);
 if(!name)return null;
 const photos=[...new Set([...arr(row.photos),...arr(row.images),...arr(row.roomImages)].flatMap(p=>{const v=photo(typeof p==='string'?p:p?.url||p?.imageUrl||p?.failoverPhoto);return v?[v]:[];}))].slice(0,12);
 const capacity=typeof row.maxOccupancy==='number'&&Number.isInteger(row.maxOccupancy)&&row.maxOccupancy>0?row.maxOccupancy:null;
 const amenities=[...new Set([...arr(row.amenities),...arr(row.facilities),...arr(row.roomFacilities)].map(a=>str(typeof a==='string'?a:a?.name||a?.facilityName).trim().slice(0,160)).filter(Boolean))].slice(0,24);
 const bedNames=[...new Set([...arr(row.bedTypes),...arr(row.beds)].map(b=>str(typeof b==='string'?b:b?.name||b?.bedType).trim().slice(0,160)).filter(Boolean))].slice(0,8);
 return {id,name,description:str(row.description||row.roomDescription),photos,capacity,amenities,bedNames};
}
export function roomCatalogue(h:Hotel):RoomFacts[]{
 const result:RoomFacts[]=[],seen=new Set<string>();
 for(const row of h.rooms){const room=normalizeRoom(row);if(!room)continue;if(room.id&&seen.has(room.id))continue;if(room.id)seen.add(room.id);result.push(room);}
 return result;
}
export function roomFacts(h:Hotel,id:string):RoomFacts|null{
 if(!id)return null;
 const rows=h.rooms.filter(r=>r&&String(r.id??r.roomId??r.mappedRoomId??'')===id);
 return rows.length===1?normalizeRoom(rows[0]):null;
}
export function roomPhoto(h:Hotel,id:string):string|null{return roomFacts(h,id)?.photos[0]||null;}


