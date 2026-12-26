/** Supplier catalogue facets. IDs come from Nuitée's documented property types and
 * live facility dictionary; never infer an amenity from a hotel name. */
export const PROPERTY_TYPES=[204,219,201,206,213,208,216,220,203,228,250,257,274,222,225] as const;
export const BOARD_CODES=['RO','BI','HB','FB','AI','DI','LI','BDI','BLI','LDI'] as const;
export const PAYMENT_CODES=['NUITEE_PAY','PROPERTY_PAY','CREDIT_CARD_SCHEDULED'] as const;
export const MEAL_GROUPS={breakfast:['BI','HB','FB','AI','BDI','BLI'],dinner:['DI','FB','AI','BDI','LDI'],lunch:['LI','FB','AI','BLI','LDI']} as const;
export type SupplierFacility={id:string;name:string;label:string;key:string};
const normalize=(s:string)=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
/** Ordered aliases are exact dictionary matches; do not use "pool" substring
 * (pool tables, towels and children's pools are not full swimming pools). */
const FACILITY_GROUPS:Record<string,string[]>={
 pool:['Swimming pool'],spa:['Spa/wellness center','Spa and wellness centre','Spa and wellness center','Full-service spa','Spa'],
 hotTub:['Hot tub/Jacuzzi','Hot tub','Jacuzzi'],gym:['Fitness center','Fitness centre','Fitness facilities','Gym'],
 parking:['Parking','Parking available','On-site parking','Free parking'],
 wifi:['Free WiFi','Free Wi-Fi','WiFi available','Wireless internet'],
 shuttle:['Airport shuttle','Airport shuttle service','Airport transportation'],
 family:['Family rooms'],sauna:['Sauna'],restaurant:['Restaurant'],ac:['Air conditioning'],
 pets:['Pets allowed','Pet friendly'],elevator:['Lift / Elevator','Elevator','Lift'],
 beach:['Beachfront','On the beach'],beachNear:['Beach access','Private beach area','Private beach'],
 business:['Business center','Business centre'],nonSmoking:['Non-smoking rooms','Non-smoking throughout'],
 accessible:['Facilities for disabled guests','Wheelchair accessible'],kids:['Children\'s playground','Children\'s club','Kids club'],
 freeParking:['Free parking'],indoorPool:['Indoor pool'],outdoorPool:['Outdoor pool'],laundry:['Laundry'],terrace:['Terrace'],
};
export function curateFacilities(raw:unknown,locale:string):SupplierFacility[]{
 if(!Array.isArray(raw))return [];
 const valid=raw.flatMap(row=>{
  if(!row||typeof row!=='object')return [];
  const id=String(row.facility_id??row.id??''),name=typeof row.facility==='string'?row.facility:typeof row.name==='string'?row.name:'';
  if(!/^[1-9]\d{0,7}$/.test(id)||!name.trim())return [];
  const translation=Array.isArray(row.translation)?row.translation.find((t:any)=>t?.lang===locale&&typeof t?.facility==='string'&&t.facility.trim()):null;
  return [{id,name,label:translation?.facility||name}];
 });
 const used=new Set<string>(),out:SupplierFacility[]=[];
 for(const [key,aliases] of Object.entries(FACILITY_GROUPS)){
  const row=aliases.map(name=>valid.find(x=>normalize(x.name)===normalize(name))).find(Boolean);
  if(row&&!used.has(row.id)){used.add(row.id);out.push({...row,key});}
 }
 return out;
}
const values=(q:URLSearchParams,key:string,re:RegExp,max=24)=>[...new Set((q.get(key)||'').split(',').filter(v=>re.test(v)))].slice(0,max);
export function catalogueCriteria(q:URLSearchParams):Record<string,string>{
 const facilityIds=values(q,'facilityIds',/^[1-9]\d{0,7}$/);
 const hotelTypeIds=values(q,'hotelTypeIds',/^\d{3}$/).filter(v=>(PROPERTY_TYPES as readonly number[]).includes(Number(v)));
 const starRating=values(q,'starRating',/^(?:[1-4]\.[05]|5\.0)$/,9);
 const rating=q.get('minRating')||'';
 const hotelName=(q.get('filterName')||'').trim().slice(0,100);
 return {...(facilityIds.length?{facilityIds:facilityIds.join(','),strictFacilitiesFiltering:'true'}:{}),...(hotelTypeIds.length?{hotelTypeIds:hotelTypeIds.join(',')}:{}),...(starRating.length?{starRating:starRating.join(',')}:{}),...(['7','8','9'].includes(rating)?{minRating:rating}:{}),...(q.get('accessible')==='1'?{advancedAccessibilityOnly:'true'}:{}),...(hotelName?{hotelName}:{})};
}
export function starValues(bands:string[],minimum='0'):string[]{
 const all=[1,1.5,2,2.5,3,3.5,4,4.5,5];
 return all.filter(n=>bands.length?bands.includes(String(Math.floor(n))):minimum!=='0'&&n>=Number(minimum)).map(n=>n.toFixed(1));
}
export type RateSupplierFilters={boardType?:string;refundableRatesOnly?:boolean};
export function rateSupplierCriteria(q:URLSearchParams):RateSupplierFilters{
 const board=values(q,'rateBoard',/^[A-Z]{2,3}$/,10).filter(v=>(BOARD_CODES as readonly string[]).includes(v));
 return {...(board.length?{boardType:board.join(',')}:{}),...(q.get('rateRefund')==='1'?{refundableRatesOnly:true}:{})};
}
