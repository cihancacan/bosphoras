import type { Stay } from './hotelEngineStay';
import { validHotelId } from './hotelEngineStay';
type Obj = Record<string,any>;
export type Hotel = {id:string;name:string;address:string;city:string;country:string;stars:number|null;rating:number|null;photos:string[];rooms:Obj[];description:string};
export type Offer = {id:string;roomNames:string[];board:string[];mappedIds:string[];amount:number;currency:string;fees:{amount:number;currency:string;description:string}[];cancellation:{tag:string;policies:Obj[]}[]};
const arr=(v:unknown):any[]=>Array.isArray(v)?v:[];
const str=(v:unknown)=>typeof v==='string'?v.slice(0,12000):'';
export function photo(v:unknown):string|null {
  if(typeof v!=='string')return null;
  try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u.href:null;}catch{return null;}
}
function normalize(row:Obj):Hotel|null {
 if(!row||!validHotelId(str(row.id||row.hotelId))||!str(row.name))return null;
 const photos=[photo(row.main_photo),photo(row.mainPhoto),photo(row.thumbnail),...arr(row.hotelImages||row.images).map(v=>photo(typeof v==='string'?v:v?.url||v?.imageUrl||v?.image||v?.failoverPhoto))].filter((v):v is string=>!!v);
 return {id:str(row.id||row.hotelId),name:str(row.name),address:str(row.address),city:str(row.city),country:str(row.country||row.countryCode),stars:typeof row.starRating==='number'?row.starRating:null,rating:typeof row.rating==='number'?row.rating:null,photos:[...new Set(photos)].slice(0,20),rooms:arr(row.rooms),description:str(row.hotelDescription||row.description)};
}
async function request(path:string,params:Record<string,string>,body?:Obj) {
 const key=process.env.NUITEE_API_KEY;
 if(!key)throw Error('missing-key');
 const url=new URL('https://api.liteapi.travel/v3.0'+path);Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));
 const response=await fetch(url,{method:body?'POST':'GET',headers:{'X-API-Key':key,accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('supplier');
 return await response.json();
}
export async function catalogue(s:Stay):Promise<Hotel[]> {
 if(s.hotelId) {const p=await request('/data/hotel',{hotelId:s.hotelId,language:s.locale});const h=normalize(p.data);if(!h||h.id!==s.hotelId)throw Error('identity');return [h];}
 const p=await request('/data/hotels',{placeId:s.placeId,language:s.locale,limit:'40',...(s.kind==='hotel'?{hotelName:s.name.split(',')[0].trim().slice(0,120)}:{})});
 if(!Array.isArray(p.data))throw Error('supplier');
 return p.data.map(normalize).filter((v:Hotel|null):v is Hotel=>!!v).slice(0,40);
}
export function exactHotel(hotels:Hotel[],name:string) {
 const norm=(s:string)=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const n=norm(name.split(',')[0]);const matches=hotels.filter(h=>norm(h.name)===n);
 return matches.length===1?matches[0]:null;
}
export async function rates(s:Stay,ids:string[],nationality:string,detail:boolean):Promise<Map<string,Offer[]>> {
 const out=new Map<string,Offer[]>();
 if(!ids.length)return out;
 const p=await request('/hotels/rates',{}, {hotelIds:ids,checkin:s.checkin,checkout:s.checkout,currency:s.currency,guestNationality:nationality,occupancies:s.rooms,roomMapping:true,maxRatesPerHotel:detail?30:3,timeout:8,includeHotelData:false});
 if(!Array.isArray(p.data)){if(String(p.error?.code)==='2001')return out;throw Error('supplier');}
 for(const h of p.data) {
  if(!ids.includes(h.hotelId))continue;
  const offers:Offer[]=[];
  for(const o of arr(h.roomTypes)) {
   const rr=arr(o.rates), total=Array.isArray(o.offerRetailRate)?o.offerRetailRate[0]:o.offerRetailRate;
   const id=str(o.offerId);if(!id||rr.length!==s.rooms.length||rr.some(r=>!str(r.name))||o.rateType==='package'||o.loyaltyMembershipIdRequired||!total||total.currency!==s.currency||typeof total.amount!=='number'||!Number.isFinite(total.amount)||total.amount<0)continue;
   const ssp=Array.isArray(o.suggestedSellingPrice)?o.suggestedSellingPrice[0]:o.suggestedSellingPrice;
   // Do not publish prices below the supplier's disclosed public floor.
   if(ssp&&ssp.currency===total.currency&&typeof ssp.amount==='number'&&ssp.amount>total.amount)continue;
   const fees=rr.flatMap(r=>arr(r.retailRate?.taxesAndFees).filter(f=>f?.included===false).map(f=>({amount:typeof f.amount==='number'?f.amount:NaN,currency:str(f.currency),description:str(f.description)})));
   offers.push({id,roomNames:rr.map(r=>str(r.name)),board:rr.map(r=>str(r.boardName||r.boardType)),mappedIds:rr.map(r=>r.mappedRoomId==null?'':String(r.mappedRoomId)),amount:total.amount,currency:total.currency,fees,cancellation:rr.map(r=>({tag:str(r.cancellationPolicies?.refundableTag),policies:arr(r.cancellationPolicies?.cancelPolicyInfos)}))});
  }
  out.set(h.hotelId,offers.sort((a,b)=>a.amount-b.amount));
 }
 return out;
}
export function roomPhoto(h:Hotel,id:string):string|null {
 if(!id)return null;
 const room=h.rooms.find(r=>String(r.id??r.roomId??r.mappedRoomId??'')===id);
 if(!room)return null;
 return arr(room.photos||room.images||room.roomImages).map(p=>photo(typeof p==='string'?p:p?.url||p?.imageUrl||p?.failoverPhoto)).find(Boolean)||null;
}
