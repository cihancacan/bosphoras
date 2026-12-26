import {HotelEngineResults} from '@/components/travel/HotelEngineResults';
import {HotelEngineEntry} from '@/components/travel/HotelEngineEntry';
import {hotelEnginePreviewEnabled} from '@/lib/travel/hotelEnginePreviewGuard';
import {parseStay,validHotelId} from '@/lib/travel/hotelEngineStay';
import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
export const metadata={title:'Bosphoras | Hotel',robots:{index:false,follow:false,nocache:true}};
export default function Page({params,searchParams}:{params:{hotelId:string};searchParams:Record<string,string|string[]|undefined>}){
 if(!hotelEnginePreviewEnabled()||!validHotelId(params.hotelId))notFound();
 const q=new URLSearchParams();for(const [key,value] of Object.entries(searchParams))if(typeof value==='string')q.set(key,value);
 q.set('hotelId',params.hotelId);
 return parseStay(q)?<HotelEngineResults searchParams={searchParams} hotelId={params.hotelId}/>:<HotelEngineEntry searchParams={{...searchParams,hotelId:params.hotelId,hotel:params.hotelId}}/>;
}

