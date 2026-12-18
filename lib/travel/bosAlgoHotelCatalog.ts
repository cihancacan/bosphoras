import catalog from '@/data/travel/bosAlgoHotelCatalog.json';
export type BosAlgoHotel=typeof catalog[number];
export type BosAlgoSelectionRow={hotel_id:string;active:boolean;position:number};
export const bosAlgoHotelCatalog:BosAlgoHotel[]=catalog;
export function selectedBosAlgoHotels(rows:BosAlgoSelectionRow[]):BosAlgoHotel[]{
 const byId=new Map(catalog.map(h=>[h.hotelId,h]));
 return rows.filter(row=>row.active).sort((a,b)=>a.position-b.position||a.hotel_id.localeCompare(b.hotel_id)).flatMap(row=>{const hotel=byId.get(row.hotel_id);return hotel?[hotel]:[];});
}
