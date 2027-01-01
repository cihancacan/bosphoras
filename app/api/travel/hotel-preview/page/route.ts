import {NextRequest,NextResponse} from 'next/server';
import {hotelEnginePreviewEnabled} from '@/lib/travel/hotelEnginePreviewGuard';
import {parseStay,validHotelId} from '@/lib/travel/hotelEngineStay';
import {hotelSearchPage,rates,hotelFacilityFacets,HOTEL_PAGE_SIZE,type Offer} from '@/lib/travel/hotelEngineSupplier';
import {listingHotel,listingRate,nextCatalogueOffset,type ListingRates} from '@/lib/travel/hotelEngineListing';
import {clubUiFixtureEnabled,internalClubPreviewTarget} from '@/lib/travel/clubPriceDisplay';
import {catalogueCriteria,rateSupplierCriteria} from '@/lib/travel/hotelEngineFacets';
export const dynamic='force-dynamic';
export const maxDuration=60;
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req:NextRequest){
 if(!hotelEnginePreviewEnabled())return reply({error:'not-found'},404);
 const q=req.nextUrl.searchParams,s=parseStay(q),nationality=q.get('nationality')||'';
 if(!s||!/^[A-Z]{2}$/.test(nationality))return reply({error:'invalid-search'},400);
 try{
  if(q.get('mode')==='facets')return reply({facilities:await hotelFacilityFacets(s.locale)});
  if(q.get('mode')==='rates'){
   const rateFilters=rateSupplierCriteria(q),deep=q.get('rateDeep')==='1'||Object.keys(rateFilters).length>0;
   const ids=[...new Set((q.get('ids')||'').split(',').filter(Boolean))];
   if(!ids.length||ids.length>HOTEL_PAGE_SIZE+1||ids.some(id=>!validHotelId(id)))return reply({error:'invalid-ids'},400);
   const result=new Map<string,Offer[]>(),failed=new Set<string>();
   const lookup=async(batch:string[],depth=deep?30:8)=>{try{const found=await rates(s!,batch,nationality,false,depth,rateFilters);for(const id of batch){const offers=found.get(id)||[];if(offers.length){const prior=result.get(id)||[];const next=new Map(prior.map(o=>[o.id,o]));for(const offer of offers)next.set(offer.id,offer);result.set(id,[...next.values()].sort((a,b)=>a.amount-b.amount));}failed.delete(id);}}catch{for(const id of batch)failed.add(id);}}
   // Smaller independent requests avoid losing a full page when one supplier is slow.
   await Promise.all(Array.from({length:Math.ceil(ids.length/20)},(_,i)=>lookup(ids.slice(i*20,i*20+20))));
   const missing=ids.filter(id=>!result.has(id)||result.get(id)!.every(o=>o.referenceOnly));
   // One recovery attempt, with at most five parallel small supplier requests.
   if(q.get('fast')!=='1'&&!deep)await Promise.all(Array.from({length:Math.ceil(missing.length/10)},(_,i)=>lookup(missing.slice(i*10,i*10+10),30)));
   const output:ListingRates={};
   const simulation=clubUiFixtureEnabled(process.env)&&q.get('clubPreview')==='1';
   for(const id of ids)output[id]=(result.get(id)||[]).map(o=>listingRate(o,simulation&&o.clubProof?internalClubPreviewTarget(process.env,true,o.amount+o.fees.filter(f=>f.currency===o.currency&&Number.isFinite(f.amount)).reduce((n,f)=>n+f.amount,0),o.currency):null,simulation));
   return reply({rates:output,failed:[...failed].filter(id=>!result.has(id))});
  }
  const offset=Number(q.get('offset')||'0');
  if(!Number.isSafeInteger(offset)||offset<0||offset%HOTEL_PAGE_SIZE!==0)return reply({error:'invalid-offset'},400);
  const result=await hotelSearchPage(s,offset,catalogueCriteria(q));
  if(result.areaError)return reply({error:'supplier-area'},503);
  return reply({hotels:result.hotels.map(listingHotel),nextOffset:nextCatalogueOffset(offset,result.received,result.hasMore)});
 }catch{return reply({error:'supplier'},503);}
}
