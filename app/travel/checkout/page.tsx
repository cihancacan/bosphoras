import {clubPublicConfig} from '@/lib/club/server';
import {notFound} from 'next/navigation';
import {hotelEnginePreviewEnabled} from '@/lib/travel/hotelEnginePreviewGuard';
import {HotelCheckout} from '@/components/travel/HotelCheckout';

export const dynamic='force-dynamic';
export const metadata={title:'Bosphoras Travel | Checkout',robots:{index:false,follow:false,nocache:true},referrer:'no-referrer' as const};
export default async function CheckoutPage(){
 if(!hotelEnginePreviewEnabled())notFound();
 const c=await clubPublicConfig().catch(()=>null);
 return <HotelCheckout auth={c?.mode==='preview'?{url:c.url,key:c.publishableKey}:null} sandbox={!!process.env.NUITEE_API_KEY?.trim().startsWith('sand_')}/>;
}
