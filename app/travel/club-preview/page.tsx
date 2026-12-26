import type {Metadata} from 'next';
import {notFound,redirect} from 'next/navigation';
import {clubUiFixtureEnabled} from '@/lib/travel/clubPriceDisplay';
import ClubHotelPreview from './ClubHotelPreview';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Bosphoras Club | Prévisualisation UX',robots:{index:false,follow:false}};
export default function Page({searchParams}:{searchParams:{demo?:string;language?:string}}){
 if(!clubUiFixtureEnabled(process.env))notFound();
 if(searchParams.demo==='1')return <ClubHotelPreview/>;
 const day=(n:number)=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
 const q=new URLSearchParams({language:searchParams.language||'fr',clubPreview:'1',checkin:day(8),checkout:day(11),occupancies:JSON.stringify([{adults:2,children:[]}]),currency:'EUR',placeId:'ChIJawhoAASnyhQR0LABvJj-zOE',name:'Istanbul',kind:'place'});
 redirect('/travel/search?'+q.toString());
}

