import type {Hotel,Offer} from './hotelEngineSupplier';
import type {RateFilterOption} from './hotelEngineRateFilters';
export type ListingHotel=Pick<Hotel,'id'|'name'|'address'|'city'|'stars'|'rating'|'photos'|'amenities'|'reviewCount'|'latitude'|'longitude'>;
export type ListingRate=RateFilterOption&{amount:number;clubAmount:number|null;clubIndicative:boolean;boardName:string;nonRefundable:boolean;feesUnknown:boolean};
export type ListingRates=Record<string,ListingRate[]>;
export function listingHotel(h:Hotel):ListingHotel{
 const {id,name,address,city,stars,rating,photos,amenities,reviewCount,latitude,longitude}=h;
 return {id,name,address,city,stars,rating,photos,amenities,reviewCount,latitude,longitude};
}
export function listingRate(o:Offer,clubAmount:number|null=null,clubIndicative=false):ListingRate{
 const verified=!o.referenceOnly&&o.feesKnown&&o.fees.every(f=>f.currency===o.currency&&Number.isFinite(f.amount)&&f.amount>=0);
 const amount=verified?o.amount+o.fees.reduce((n,f)=>n+f.amount,0):o.amount;
 const board=!o.referenceOnly&&o.boardCodes.length&&o.boardCodes.every(b=>b&&b===o.boardCodes[0])?o.boardCodes[0]:'';
 return {amount,price:verified||o.referenceOnly?amount:null,board,boardName:board?o.board[0]||board:'',payments:o.paymentTypes,refundable:!o.referenceOnly&&o.cancellation.length>0&&o.cancellation.every(c=>c.tag==='RFN'),nonRefundable:!o.referenceOnly&&o.cancellation.some(c=>c.tag==='NRFN'),verified,reference:o.referenceOnly,feesUnknown:!verified&&!o.referenceOnly,clubAmount:verified&&clubAmount!==null&&clubAmount>0&&clubAmount<amount?clubAmount:null,clubIndicative};
}
export function mergeListingHotels<T extends {id:string}>(previous:T[],next:T[]):T[]{
 const seen=new Set(previous.map(h=>h.id));return [...previous,...next.filter(h=>{if(seen.has(h.id))return false;seen.add(h.id);return true;})];
}
/** Use available pages, never silently impose a hotel-count cap. */
export function nextCatalogueOffset(offset:number,received:number,hasMore:boolean):number|null{
 return hasMore&&received>0&&Number.isSafeInteger(offset+received)?offset+received:null;
}
