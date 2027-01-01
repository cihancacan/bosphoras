// A return link is an itinerary hint, never an entitlement or a price guarantee.
const stayId=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const itineraryPath=/^\/travel\/(search|hotel\/lp[a-zA-Z0-9]{1,40})$/;
const allowedParams=new Set(['language','checkin','checkout','occupancies','currency','hotelId','placeId','name','kind','selectedHotelId','page','nationality','mapLat','mapLng','mapRadius','returnHotel','clubPreview']);
export const CLUB_STAY_KEY='bosphoras-club-return-v1';
export const REVIEW_TTL=20*60*1000;
export const ITINERARY_TTL=24*60*60*1000;
type StayRecord={path:string;until:number;fallback?:string};
type ReviewHint={created?:unknown;back?:unknown};
export function checkoutStayId(path:unknown,origin:string):string|null{
 if(typeof path!=='string'||!path.startsWith('/travel/checkout?')||path.length>6000||path.includes('\\'))return null;
 try{const u=new URL(path,origin);const id=u.searchParams.get('stay');return u.origin===origin&&u.pathname==='/travel/checkout'&&id&&stayId.test(id)?id:null;}catch{return null;}
}
export function sanitizeClubItinerary(path:unknown,origin:string,locale?:string):string|null{
 if(typeof path!=='string'||!path.startsWith('/travel/')||path.length>6000||path.includes('\\'))return null;
 try{
  const u=new URL(path,origin);
  if(u.origin!==origin||!itineraryPath.test(u.pathname))return null;
  const q=new URLSearchParams();
  u.searchParams.forEach((value,name)=>{if(allowedParams.has(name))q.set(name,value);});
  if(!/^\d{4}-\d{2}-\d{2}$/.test(q.get('checkin')||'')||!/^\d{4}-\d{2}-\d{2}$/.test(q.get('checkout')||'')||!q.get('occupancies'))return null;
  if(q.get('clubPreview')!=='1')q.delete('clubPreview');
  if(locale)q.set('language',locale);
  return u.pathname+'?'+q.toString();
 }catch{return null;}
}
export function makeClubStay(path:string,origin:string,review:ReviewHint|null,now=Date.now()):StayRecord|null{
 const id=checkoutStayId(path,origin);
 if(id){
  const fallback=sanitizeClubItinerary(review?.back,origin);
  if(!fallback)return null;
  return {path:'/travel/checkout?stay='+id,until:now+ITINERARY_TTL,fallback};
 }
 const valid=sanitizeClubItinerary(path,origin);
 return valid?{path:valid,until:now+ITINERARY_TTL}:null;
}
export function resolveClubStay(item:unknown,review:ReviewHint|null,origin:string,locale:string,now=Date.now()):string|null{
 if(!item||typeof item!=='object')return null;
 const entry=item as Partial<StayRecord>;
 if(typeof entry.until!=='number'||!Number.isFinite(entry.until)||entry.until<=now||entry.until>now+ITINERARY_TTL)return null;
 const id=checkoutStayId(entry.path,origin);
 if(id){
  const created=review?.created;
  if(typeof created==='number'&&Number.isFinite(created)&&created<=now&&now-created<REVIEW_TTL)return '/travel/checkout?stay='+id;
  // An expired offer must be re-fetched; preserve only the same hotel's itinerary.
  return sanitizeClubItinerary(entry.fallback??review?.back,origin,locale);
 }
 return sanitizeClubItinerary(entry.path,origin,locale);
}
export function canResumeClubStay(member:{status?:string;startsAt?:string|null;endsAt?:string|null}|null,now=Date.now()):boolean{
 if(member?.status!=='active'||!member.startsAt||!member.endsAt)return false;
 const start=Date.parse(member.startsAt),end=Date.parse(member.endsAt);
 return Number.isFinite(start)&&Number.isFinite(end)&&start<=now&&now<end;
}
