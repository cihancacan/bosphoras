'use client';
import {useEffect,useState} from 'react';
import type {TravelLocale} from '@/lib/travel/i18n';
import {clubTravelWords} from './clubTravelWords';
import {bookingCollectionPath} from '@/lib/travel/collectionPresentation';
const key='bosphoras-club-return-v1';
const allowedParams=new Set(['language','checkin','checkout','occupancies','currency','hotelId','placeId','name','kind','selectedHotelId','page','nationality','mapLat','mapLng','mapRadius','returnHotel']);
export function saveClubStay(){
 const url=new URL(window.location.href);
 if(url.pathname==='/travel/checkout'&&/^[a-f0-9-]{36}$/.test(url.searchParams.get('stay')||'')){
  try{sessionStorage.setItem(key,JSON.stringify({path:'/travel/checkout?stay='+url.searchParams.get('stay'),until:Date.now()+1200000}));}catch{}
  return;
 }
 if(!/^\/travel\/(search|hotel\/lp[a-zA-Z0-9]{1,40})$/.test(url.pathname))return;
 const q=new URLSearchParams();
 url.searchParams.forEach((value,name)=>{if(allowedParams.has(name))q.set(name,value);});
 if(!q.has('checkin')||!q.has('checkout')||!q.has('occupancies'))return;
 try{sessionStorage.setItem(key,JSON.stringify({path:url.pathname+'?'+q,until:Date.now()+2*60*60*1000}));}catch{}
}
export function ClubStayReturn({locale,label,className}:{locale:TravelLocale;label:string;className?:string}){
 const [href,setHref]=useState('');
 useEffect(()=>{try{
  const item=JSON.parse(sessionStorage.getItem(key)||'null');
  if(!item||item.until<=Date.now()||typeof item.path!=='string'||item.path.length>6000)return;
  const u=new URL(item.path,window.location.origin);
  if(u.origin===window.location.origin&&u.pathname==='/travel/checkout'&&/^[a-f0-9-]{36}$/.test(u.searchParams.get('stay')||'')){setHref('/travel/checkout?stay='+u.searchParams.get('stay'));return;}
  if(u.origin!==window.location.origin||!/^\/travel\/(search|hotel\/lp[a-zA-Z0-9]{1,40})$/.test(u.pathname))return;
  for(const k of Array.from(u.searchParams.keys()))if(!allowedParams.has(k))u.searchParams.delete(k);
  u.searchParams.set('language',locale);
  setHref(u.pathname+'?'+u.searchParams.toString());
 }catch{}},[locale]);
 return <a href={href||bookingCollectionPath(locale)+'?service=hotels'} className={className}>{href?clubTravelWords[locale][6]:label}</a>;
}
