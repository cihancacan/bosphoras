import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {clubUiFixtureEnabled} from '@/lib/travel/clubPriceDisplay';
import ClubHotelPreview from './ClubHotelPreview';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Bosphoras Club | Prévisualisation UX',robots:{index:false,follow:false}};
export default function Page(){
 if(!clubUiFixtureEnabled(process.env))notFound();
 return <ClubHotelPreview/>;
}
