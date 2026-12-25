import { HotelEngineResults } from '@/components/travel/HotelEngineResults';
export const dynamic='force-dynamic';
export const metadata={title:'Bosphoras | Hotel',robots:{index:false,follow:false,nocache:true}};
export default function Page({params,searchParams}:{params:{hotelId:string};searchParams:Record<string,string|string[]|undefined>}){return <HotelEngineResults searchParams={searchParams} hotelId={params.hotelId}/>;}

