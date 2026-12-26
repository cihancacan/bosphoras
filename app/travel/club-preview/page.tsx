import type {Metadata} from 'next';
import {notFound,redirect} from 'next/navigation';
import {clubUiFixtureEnabled} from '@/lib/travel/clubPriceDisplay';
import ClubHotelPreview from './ClubHotelPreview';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Bosphoras Club | Prévisualisation UX',robots:{index:false,follow:false}};
export default function Page({searchParams}:{searchParams:{demo?:string;language?:string}}){
 if(!clubUiFixtureEnabled(process.env))notFound();
 if(searchParams.demo==='1')return <ClubHotelPreview/>;
 redirect('/travel/search?language='+encodeURIComponent(searchParams.language||'fr'));
}

