import 'server-only';
import {nuiteeCatalogueKey} from './nuiteeSandbox';
const RATE_URL='https://api.liteapi.travel/v3.0/hotels/rates';
const CURRENCIES=new Set(['EUR','USD','GBP','TRY','AED','SAR','QAR','CAD','CHF']);
type Input={hotelId:string;checkin:string;checkout:string;adults:number;guestNationality:string;currency:string};
type Rate={name:string;key:string;amount:number;commission:number;ssp:number|null};
export function parseClubHotelRequest(body:unknown):Input|null{
 if(!body||typeof body!=='object')return null;
 const b=body as Record<string,unknown>;
 if(typeof b.hotelId!=='string'||!/^lp[a-zA-Z0-9]{1,40}$/.test(b.hotelId)||typeof b.checkin!=='string'||typeof b.checkout!=='string'||typeof b.adults!=='number'||!Number.isInteger(b.adults)||b.adults<1||b.adults>4||typeof b.guestNationality!=='string'||! /^[A-Z]{2}$/.test(b.guestNationality)||typeof b.currency!=='string'||!CURRENCIES.has(b.currency))return null;
 function date(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return NaN;const n=Date.parse(value+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?n:NaN;}
 const start=date(b.checkin),end=date(b.checkout),today=date(new Date().toISOString().slice(0,10));
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<today||start>today+365*86400000||end<=start||end-start>28*86400000)return null;
 return {hotelId:b.hotelId,checkin:b.checkin,checkout:b.checkout,adults:b.adults,guestNationality:b.guestNationality,currency:b.currency};
}
function money(x:unknown,currency:string):number|null{
 if(Array.isArray(x)){if(x.length!==1)return null;x=x[0];}
 if(!x||typeof x!=='object')return null;
 const o=x as Record<string,unknown>;const amount=o.amount;
 if(o.currency!==currency||typeof amount!=='number'||!Number.isFinite(amount)||amount<0||amount>10000000)return null;
 const minor=Math.round(amount*100);
 return Math.abs(minor-amount*100)<0.00001?minor:null;
}
function stable(x:unknown):string{
 if(Array.isArray(x))return '['+x.map(stable).join(',')+']';
 if(x&&typeof x==='object'){const o=x as Record<string,unknown>;return '{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+stable(o[k])).join(',')+'}';}
 return JSON.stringify(x)??'null';
}
// Only comparable, single-room, prepaid commission offers with the full same conditions.
// Never use the offer identifiers as a comparison key: margin changes may produce different IDs.
function normalize(body:unknown,input:Input):Rate[]{
 if(!body||typeof body!=='object')return [];
 const data=(body as {data?:unknown}).data;
 if(!Array.isArray(data))return [];
 const out:Rate[]=[];
 for(const hotel of data.slice(0,3)){
  if(hotel?.hotelId!==input.hotelId||!Array.isArray(hotel.roomTypes))continue;
  for(const offer of hotel.roomTypes.slice(0,100)){
   if(!offer||offer.priceType!=='commission'||!['standard','package'].includes(offer.rateType)||!Array.isArray(offer.rates)||offer.rates.length!==1)continue;
   const rate=offer.rates[0];
   if(!rate||!Number.isInteger(rate.mappedRoomId)||rate.mappedRoomId<=0||typeof rate.name!=='string'||typeof rate.boardType!=='string'||rate.adultCount!==input.adults||rate.childCount!==0||!Array.isArray(rate.paymentTypes)||rate.paymentTypes.length!==1||rate.paymentTypes[0]!=='NUITEE_PAY'||!rate.cancellationPolicies||!['RFN','NRFN'].includes(rate.cancellationPolicies.refundableTag)||!Array.isArray(rate.cancellationPolicies.cancelPolicyInfos)||!Array.isArray(rate.cancellationPolicies.hotelRemarks)||!Array.isArray(rate.retailRate?.taxesAndFees))continue;
   const amount=money(offer.offerRetailRate,input.currency),commission=money(rate.commission,input.currency),roomTotal=money(rate.retailRate.total,input.currency),ssp=money(offer.suggestedSellingPrice,input.currency);
   if(amount===null||amount<=0||roomTotal!==amount||commission===null||commission>amount)continue;
   // The absolute cancellation amounts, perks and all taxes/fees must match, not merely the refund flag.
   const key=stable({mappedRoomId:rate.mappedRoomId,name:rate.name,adultCount:rate.adultCount,childCount:rate.childCount,boardType:rate.boardType,boardName:rate.boardName,remarks:rate.remarks,cancellation:rate.cancellationPolicies,taxesAndFees:rate.retailRate.taxesAndFees,rateType:offer.rateType,perks:rate.perks??[],paymentTypes:rate.paymentTypes});
   out.push({name:rate.name.slice(0,140),key,amount,commission,ssp});
  }
 }
 return out;
}
async function rates(key:string,input:Input,margin?:number){
 const response=await fetch(RATE_URL,{method:'POST',headers:{'X-API-Key':key,'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({hotelIds:[input.hotelId],checkin:input.checkin,checkout:input.checkout,currency:input.currency,guestNationality:input.guestNationality,occupancies:[{adults:input.adults}],roomMapping:true,maxRatesPerHotel:30,timeout:6,...(margin===undefined?{}:{margin})}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(11000)});
 if(response.status===204)return [];
 if(!response.ok)throw new Error('supplier_unavailable');
 const body=await response.json();
 if(!body||!Array.isArray(body.data)||body.error)throw new Error('invalid_response');
 return normalize(body,input);
}
// Private admin comparison only. Never books/prebooks, publishes supplier rates, changes account margin,
// sends PII, or returns booking tokens. The reference quote is an API quote, not verified white-label retail.
export async function compareClubNuiteeRates(input:Input){
 const key=nuiteeCatalogueKey();if(!key)return {status:'disabled' as const};
 try{
  const [reference,member]=await Promise.all([rates(key,input,16),rates(key,input,6)]);
  const result=[];
  for(const m of member){
   const matches=reference.filter(r=>r.key===m.key&&r.amount-r.commission===m.amount-m.commission);
   if(matches.length===0)continue;
   const r=matches.sort((a,b)=>a.amount-b.amount)[0];
   if(r.amount<=m.amount||m.commission<=0)continue;
   result.push({room:m.name,referenceMinor:r.amount,memberMinor:m.amount,commissionMinor:m.commission,discountMinor:r.amount-m.amount,discountPct:Math.floor(10000*(r.amount-m.amount)/r.amount)/100,belowSuggestedPublic:m.ssp===null?null:m.amount<m.ssp});
  }
  return {status:'ok' as const,currency:input.currency,referenceOffers:reference.length,memberOffers:member.length,pairs:result.sort((a,b)=>b.discountPct-a.discountPct).slice(0,8),bookingAvailable:false as const};
 }catch{return {status:'supplier_unavailable' as const};}
}
