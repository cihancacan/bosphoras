import {createHash, createCipheriv, createDecipheriv, randomBytes} from 'node:crypto';
import {clubTargetAmount,clubUiFixtureEnabled} from './clubPriceDisplay';
type Raw=Record<string,any>;
type StayDetails={hotelId:string;checkin:string;checkout:string;currency:string;guestNationality:string;occupancies:{adults:number;children?:number[]}[]};
function secret(){
 const key=process.env.NUITEE_API_KEY?.trim();
 return key?.startsWith('sand_')&&clubUiFixtureEnabled(process.env)?createHash('sha256').update('club-hotel-sandbox-v1:'+key).digest():null;
}
const hash=(o:unknown)=>createHash('sha256').update(JSON.stringify(o)).digest('hex');
function signature(o:Raw){
 if(!Array.isArray(o.rates)||!o.rates.length||o.loyaltyMembershipIdRequired||o.rateType==='package')return null;
 const rooms=[];
 for(const r of o.rates){
  if(!r?.name||!r.boardType||r.rateType==='package'||r.loyaltyMembershipIdRequired||!['RFN','NRFN'].includes(r.cancellationPolicies?.refundableTag))return null;
  const fees=r.retailRate?.taxesAndFees;
  if(fees!==null&&(!Array.isArray(fees)||fees.some((f:Raw)=>!f||typeof f.included!=='boolean')))return null;
  // Preserve fixed penalties exactly. A full-stay penalty scales with the room price.
  const roomTotal=[r.retailRate?.total].flat()[0];
  const policy=r.cancellationPolicies;
  const normalized={...policy,cancelPolicyInfos:Array.isArray(policy.cancelPolicyInfos)?policy.cancelPolicyInfos.map((f:Raw)=>f?.type==='amount'&&roomTotal?.amount>0&&f.currency===roomTotal.currency&&f.amount===roomTotal.amount?{...f,amount:'FULL_ROOM'}:f):policy.cancelPolicyInfos};
  rooms.push([r.mappedRoomId,r.name,r.boardType,r.boardName,r.adultCount,r.childCount,r.occupancyNumber,r.rateType,r.paymentTypes,r.remarks,r.perks,normalized,fees?.filter((f:Raw)=>!f.included)??[]]);
 }
 return hash([o.rateType,o.paymentTypes,o.perks,rooms]);
}
export function clubProof(stay:StayDetails,o:Raw,base:number,fees:number,commission:number){
 const key=secret(),target=clubTargetAmount(base+fees,stay.currency);
 if(!key||target===null||!Number.isFinite(commission)||commission<=0||commission>=base||!Number.isFinite(fees)||fees<0)return;
 const net=base-commission,price=Number((target-fees).toFixed(6)),match=signature(o);
 if(!match||price<=net||price>=base)return;
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
 const payload={stay,base,fees,price,net,match,id:hash(o.offerId),exp:Date.now()+1200000};
 return Buffer.concat([iv,cipher.update(JSON.stringify(payload)),cipher.final(),cipher.getAuthTag()]).toString('base64url');
}
export async function memberOffer(token:string,id:string,base:number,currency:string){
 const key=secret();if(!key||typeof token!=='string'||token.length>6000)return null;
 const buf=Buffer.from(token,'base64url'),cipher=createDecipheriv('aes-256-gcm',key,buf.subarray(0,12));
 cipher.setAuthTag(buf.subarray(-16));
 const p=JSON.parse(Buffer.concat([cipher.update(buf.subarray(12,-16)),cipher.final()]).toString());
 if(p.exp<=Date.now()||p.id!==hash(id)||p.base!==base||p.stay.currency!==currency)return null;
 const {hotelId,...stay}=p.stay;
 let margin=Number(((p.price/p.net-1)*100).toFixed(6));
 const unit=10**-(new Intl.NumberFormat('en',{style:'currency',currency}).resolvedOptions().maximumFractionDigits??2);
 let previous:{price:number;margin:number}|undefined;
 let best:{id:string;price:number;fees:number;penalties:number[][]}|undefined;
 for(let attempt=0;attempt<3;attempt++){
 if(!Number.isFinite(margin)||margin<=0||margin>100)return null;
 const response=await fetch('https://api.liteapi.travel/v3.0/hotels/rates',{method:'POST',headers:{'X-API-Key':process.env.NUITEE_API_KEY!.trim(),'Content-Type':'application/json'},body:JSON.stringify({...stay,hotelIds:[hotelId],roomMapping:true,maxRatesPerHotel:40,includeHotelData:false,timeout:10,margin}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!response.ok){console.warn('club-check status',response.status);return null;}
 const data=(await response.json()).data;
 const offers=Array.isArray(data)?data.find(h=>h.hotelId===hotelId)?.roomTypes:null;
 if(!Array.isArray(offers))return null;
 let candidate:number|undefined;let matches=0;
 for(const o of offers){
  if(!o?.offerId||signature(o)!==p.match)continue;
  const value=(v:any)=>[v].flat().find(x=>x?.currency===currency&&Number.isFinite(x.amount))?.amount;
  const price=value(o.offerRetailRate);
  const commission=o.rates.reduce((n:number,r:Raw)=>n+value(r.commission),0);
  matches++;
  if(!Number.isFinite(price)||!(commission>0)||Math.abs(price-commission-p.net)>unit+1e-7)continue;
  if(candidate===undefined||Math.abs(price-p.price)<Math.abs(candidate-p.price))candidate=price;
  // Sandbox EUR only. The quoted amount must still match prebook and payment exactly.
  const favorable=currency==='EUR' && price<p.price && p.price-price<=0.02000001 && price>p.net && Math.abs(price*100-Math.round(price*100))<1e-7;
  if(price===p.price||favorable){
   const quote={id:o.offerId,price,fees:p.fees,penalties:o.rates.map((r:Raw)=>(r.cancellationPolicies.cancelPolicyInfos||[]).map((f:Raw)=>f.type==='amount'&&f.currency===currency&&Number.isFinite(f.amount)?f.amount:null))};
   if(price===p.price)return quote;
   // Prefer the exact ten-percent price, even if a favorable rounded offer appears first.
   if(!best||price>=best.price)best=quote;
  }
 }
 // Only refine against the same room, terms and net. Never round up.
 console.info('club-check',JSON.stringify({attempt,matches,count:offers.length,delta:candidate==null?null:Math.round((candidate-p.price)/unit)}));
 if(candidate===undefined)return null;
 if(previous?.price===candidate)break;
 const slope:number=previous?(candidate-previous.price)/(margin-previous.margin):Math.abs(candidate-p.net/(1-margin/100))<=unit ? candidate*p.price/(100*p.net) : p.net/100;
 if(!(slope>0))break;
 previous={price:candidate,margin};
 margin=Number((margin+(p.price-candidate)/slope).toFixed(6));
 }
 // Retain a bounded, customer-favorable EUR adjustment only after refinement.
 // The prebook and payment still have to match it exactly.
 return best??null;
}
