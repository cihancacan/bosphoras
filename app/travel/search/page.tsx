import { HotelSearchPreparationPage, hotelSearchMetadata, type HotelSearchParams } from '@/components/travel/HotelSearchPreparationPage';

export const dynamic = 'force-dynamic';
import { hotelEnginePreviewEnabled } from '@/lib/travel/hotelEnginePreviewGuard';
import { HotelEngineResults } from '@/components/travel/HotelEngineResults';
export const metadata = hotelEnginePreviewEnabled() ? { title:'Bosphoras | Hotels', robots:{index:false,follow:false,nocache:true} } : hotelSearchMetadata('fr');
export default function Page({ searchParams }: { searchParams: HotelSearchParams & Record<string,string|string[]|undefined> }) { if(hotelEnginePreviewEnabled() && searchParams.occupancies) return <HotelEngineResults searchParams={searchParams}/>; return <HotelSearchPreparationPage locale="fr" searchParams={searchParams} />; }

