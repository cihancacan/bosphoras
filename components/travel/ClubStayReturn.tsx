'use client';
import {useEffect,useState} from 'react';
import type {TravelLocale} from '@/lib/travel/i18n';
import {clubTravelWords} from './clubTravelWords';
import {bookingCollectionPath} from '@/lib/travel/collectionPresentation';
import {CLUB_STAY_KEY,checkoutStayId,makeClubStay,resolveClubStay} from '@/lib/travel/clubStayResume';

function readReview(path:unknown){
 try{const id=checkoutStayId(path,window.location.origin);
 return id?JSON.parse(sessionStorage.getItem('hotel-review:'+id)||'null'):null;}catch{return null;}
}
export function saveClubStay(){
 try{
  const path=window.location.pathname+window.location.search;
  const record=makeClubStay(path,window.location.origin,readReview(path));
  if(record)sessionStorage.setItem(CLUB_STAY_KEY,JSON.stringify(record));
 }catch{}
}
export function getClubStayHref(locale:TravelLocale):string|null{
 try{
  const item=JSON.parse(sessionStorage.getItem(CLUB_STAY_KEY)||'null');
  return item?resolveClubStay(item,readReview(item.path),window.location.origin,locale):null;
 }catch{return null;}
}
export function ClubStayReturn({locale,label,className}:{locale:TravelLocale;label:string;className?:string}){
 const [href,setHref]=useState('');
 useEffect(()=>{setHref(getClubStayHref(locale)||'');},[locale]);
 return <a href={href||bookingCollectionPath(locale)+'?service=hotels'} className={className}>{href?clubTravelWords[locale][6]:label}</a>;
}
