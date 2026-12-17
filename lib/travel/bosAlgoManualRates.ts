import { createIsolatedPortalSupabase } from '@/lib/portalSupabase';
import { bosAlgoRateWindow } from './bosAlgoRateFeed';
import { promotionKeys, validateCustomLabels, type PromotionKey } from './bosAlgoPromotions';
import type { BosAlgoPublicRate } from './bosAlgoPublicRates';

export async function loadBosAlgoManualRates(ids:string[],now:number):Promise<BosAlgoPublicRate[]>{
 try{
  const {checkin,checkout}=bosAlgoRateWindow(now);
  const client=createIsolatedPortalSupabase();
  const {data,error}=await client.from('bosalgo_manual_offers').select('hotel_id,checkin,checkout,reference_total_minor,sale_total_minor,room,board,free_cancellation_before,conditions,checked_at,expires_at,promotions,custom_label,custom_labels,badge_color').eq('checkin',checkin).eq('checkout',checkout).abortSignal(AbortSignal.timeout(3500));
  if(error||!data)return [];
  return data.flatMap((r:any):BosAlgoPublicRate[]=>{
   const checked=Date.parse(r.checked_at),expiry=Date.parse(r.expires_at);
   if(!ids.includes(r.hotel_id)||r.checkin!==checkin||r.checkout!==checkout||!Number.isFinite(checked)||checked>now||!Number.isFinite(expiry)||expiry<=now||expiry>checked+86400000||!Number.isInteger(r.sale_total_minor)||!Number.isInteger(r.reference_total_minor)||r.sale_total_minor<=0||r.sale_total_minor>r.reference_total_minor||!['roomOnly','breakfast'].includes(r.board)||!r.room)return [];
   const discount=r.reference_total_minor>r.sale_total_minor;
   const key=Array.isArray(r.promotions)?r.promotions.find((p:string)=>promotionKeys.includes(p as PromotionKey)):undefined;
   const promotion=discount&&key&&/^#[0-9a-fA-F]{6}$/.test(r.badge_color)&& (key!=='custom'||r.custom_label?.trim())?{key,label:key==='custom'?String(r.custom_label).slice(0,40):'',color:r.badge_color,...(key==='custom'?{labels:validateCustomLabels(r.custom_labels,String(r.custom_label))||undefined}:{})}:undefined;
   return [{hotelId:r.hotel_id,checkin,checkout,currency:'EUR',adults:2,childrenAges:[],room:r.room,board:r.board,freeCancellationBefore:r.free_cancellation_before,stayTotalMinor:r.sale_total_minor,additionalFeesMinor:0,checkedAt:r.checked_at,expiresAt:r.expires_at,manual:true,conditions:r.conditions||undefined,...(discount?{referenceTotalMinor:r.reference_total_minor,referenceNightlyMinor:Math.round(r.reference_total_minor/3)}:{}),promotion}];
  });
 }catch{return [];}
}
