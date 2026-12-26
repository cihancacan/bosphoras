import { HotelSearchPreparationPage, hotelSearchMetadata, type HotelSearchParams } from '@/components/travel/HotelSearchPreparationPage';
import { hotelEnginePreviewEnabled } from '@/lib/travel/hotelEnginePreviewGuard';
import { parseStay } from '@/lib/travel/hotelEngineStay';
import { HotelEngineResults } from '@/components/travel/HotelEngineResults';
import { HotelEngineEntry } from '@/components/travel/HotelEngineEntry';
export const dynamic='force-dynamic';
export const metadata=hotelEnginePreviewEnabled()?{title:'Bosphoras | Hotels',robots:{index:false,follow:false,nocache:true}}:hotelSearchMetadata('fr');
export default function Page({searchParams}:{searchParams:HotelSearchParams&Record<string,string|string[]|undefined>}){
 if(hotelEnginePreviewEnabled()){
  const q=new URLSearchParams();for(const [key,value] of Object.entries(searchParams))if(typeof value==='string')q.set(key,value);
  return parseStay(q)?<HotelEngineResults searchParams={searchParams}/>:<HotelEngineEntry searchParams={searchParams}/>;
 }
 return <HotelSearchPreparationPage locale="fr" searchParams={searchParams}/>;
}

