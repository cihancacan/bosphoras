import { createIsolatedPortalSupabase } from '@/lib/portalSupabase';
import { promotionKeys, validateCustomLabels, type PromotionKey } from './bosAlgoPromotions';
import { competitorSources, type ManualCompetitor } from './bosAlgoManualComparison';
import {stayNights,validOfferOccupancies} from './bosAlgoManualStay';
import type { BosAlgoPublicRate } from './bosAlgoPublicRates';

export async function loadBosAlgoManualRates(ids:string[],now:number):Promise<BosAlgoPublicRate[]>{
 try{
  const client=createIsolatedPortalSupabase();
  const {data,error}=await client.from('bosalgo_manual_offers').select('hotel_id,checkin,checkout,occupancies,reference_total_minor,sale_total_minor,expedia_total_minor,hotels_total_minor,booking_total_minor,room,board,free_cancellation_before,conditions,checked_at,expires_at,promotions,custom_label,custom_labels,badge_color,price_locked_until').abortSignal(AbortSignal.timeout(3500));
  if(error||!data)return [];
  return data.flatMap((r:any):BosAlgoPublicRate[]=>{
   const checked=Date.parse(r.checked_at),expiry=Date.parse(r.expires_at);
   const checkin=String(r.checkin),checkout=String(r.checkout);
   if(!ids.includes(r.hotel_id)||!stayNights(checkin,checkout)||!validOfferOccupancies(r.occupancies)||!Number.isFinite(checked)||checked>now||!Number.isFinite(expiry)||expiry<=now||expiry!==Date.parse(checkin+'T00:00:00+03:00')||!Number.isInteger(r.sale_total_minor)||!Number.isInteger(r.reference_total_minor)||r.sale_total_minor<=0||r.sale_total_minor>r.reference_total_minor||!['roomOnly','breakfast','unknown'].includes(r.board))return [];
   const competitors:ManualCompetitor[]=competitorSources.flatMap(source=>{const amount=r[source+'_total_minor'];return Number.isInteger(amount)&&amount>0&&amount<=100000000?[{source,totalMinor:amount}]:[];});
   const chosen=Array.isArray(r.promotions)?r.promotions.find((p:string)=>promotionKeys.includes(p as PromotionKey)):undefined;
   const lockUntil=typeof r.price_locked_until==='string'?Date.parse(r.price_locked_until):NaN;
   const locked=chosen==='bosalgo_locked'&&Number.isFinite(lockUntil)&&lockUntil>now;
   const key=chosen==='bosalgo_locked'&&!locked?'bosalgo_detected':chosen;
   const promotion=key&&/^#[0-9a-fA-F]{6}$/.test(r.badge_color)&& (key!=='custom'||r.custom_label?.trim())?{key,label:key==='custom'?String(r.custom_label).slice(0,40):'',color:r.badge_color,...(locked?{lockedUntil:r.price_locked_until}:{}),...(key==='custom'?{labels:validateCustomLabels(r.custom_labels,String(r.custom_label))||undefined}:{})}:undefined;
   return [{hotelId:r.hotel_id,checkin,checkout,currency:'EUR',occupancies:r.occupancies,adults:r.occupancies.reduce((sum:number,room:{adults:number})=>sum+room.adults,0),childrenAges:r.occupancies.flatMap((room:{children:number[]})=>room.children),room:r.room,board:r.board,freeCancellationBefore:r.free_cancellation_before,stayTotalMinor:r.sale_total_minor,additionalFeesMinor:0,checkedAt:r.checked_at,expiresAt:r.expires_at,manual:true,conditions:r.conditions||undefined,competitors,promotion}];
  });
 }catch{return [];}
}
