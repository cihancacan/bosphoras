/** Browser-only view state keys, scoped to the complete search, not a guest account. */
export function hotelFilterKey(context:string):string{
 const q=new URLSearchParams(context);
 for(const k of ['page','diagnostics','returnHotel'])q.delete(k);
 q.sort();return q.toString();
}
export function hotelViewKey(context:string):string{
 const q=new URLSearchParams(context);q.delete('diagnostics');q.delete('returnHotel');q.sort();return q.toString();
}
export type HotelFilterState={name:string;budget:string;stars:string;refund:boolean;priced:boolean;sort:string;nightly:string;minRating:string;amenities:string[];maxDistance:string;board:string;payment:string;facilityIds?:string[];propertyTypes?:string[];starBands?:string[];accessible?:boolean;club?:boolean};
export function filtersForNewArea(value:HotelFilterState):HotelFilterState{
 return {...value,name:'',maxDistance:'',sort:value.sort==='5'?'0':value.sort};
}
export function filterCount(v:HotelFilterState):number{
 return Number(!!v.name.trim())+Number(!!v.budget)+Number(v.stars!=='0')+Number(v.refund)+Number(v.priced)+Number(!!v.nightly)+Number(v.minRating!=='0')+v.amenities.length+Number(!!v.maxDistance)+Number(!!v.board)+Number(!!v.payment)+(v.facilityIds?.length||0)+(v.propertyTypes?.length||0)+(v.starBands?.length||0)+Number(!!v.accessible)+Number(!!v.club);
}
