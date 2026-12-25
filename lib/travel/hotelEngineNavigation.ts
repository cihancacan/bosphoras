/** Keep the exact property on stay edits, without changing the original list context. */
export function previewHotelEditHref(result:string,detailId:string,previousContext:string):string{
 if(!/^lp[a-zA-Z0-9]{1,40}$/.test(detailId)||!result.startsWith('/travel/search?'))return result;
 const next=new URLSearchParams(result.slice('/travel/search?'.length));
 if(next.get('hotelId')!==detailId)return result;
 const previous=new URLSearchParams(previousContext);
 next.delete('hotelId');
 for(const key of ['placeId','name','kind','selectedHotelId','page','diagnostics','mapLat','mapLng','mapRadius']){
  const value=previous.get(key);if(value!==null)next.set(key,value);else if(key==='placeId')next.delete(key);
 }
 return '/travel/hotel/'+detailId+'?'+next.toString();
}

