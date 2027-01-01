'use client';
import {trackConversion} from '@/lib/conversionAnalytics';
import {useRef} from 'react';
import Link from 'next/link';
import type {TravelLocale} from '@/lib/travel/i18n';
import {clubTravelWords} from './clubTravelWords';
import {saveClubStay} from './ClubStayReturn';
import {X} from 'lucide-react';
export function HotelClubPanel({locale,hotel,stay}:{locale:TravelLocale;hotel:string;stay:string}){
 const w=clubTravelWords[locale];
 const panel=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 return <><button ref={trigger} type="button" className="min-h-11 text-start text-xs font-semibold text-[#BF0D51] focus-visible:outline-[#BF0D51]" onClick={()=>{trackConversion('hotel_club_view',{service_id:'hotels',language:locale});saveClubStay();panel.current?.showModal();}}>{w[2]}</button>
 <dialog ref={panel} onClose={()=>trigger.current?.focus()} className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none max-h-[85dvh] overflow-auto rounded-t-2xl bg-white p-6 text-[#183341] backdrop:bg-black/40 sm:inset-y-0 sm:start-auto sm:end-0 sm:h-full sm:max-h-full sm:w-[420px] sm:rounded-none">
 <button type="button" aria-label={locale==='fr'?'Fermer':'Close'} onClick={()=>panel.current?.close()} className="absolute end-4 top-4 grid h-11 w-11 place-items-center rounded-full border"><X size={20}/></button>
 <p className="text-xs font-semibold text-[#BF0D51]">BOSPHORAS CLUB</p>
 <h2 className="mt-5 text-2xl font-bold">{hotel}</h2><p className="mt-2 text-sm">{stay}</p>
 <div className="my-5 rounded-xl bg-[#183341] p-5 text-white"><strong>Bosphoras Club</strong><p className="mt-3 text-sm">{w[4]}</p></div>
 <Link href={'/club?lang='+locale} onClick={saveClubStay} className="flex min-h-11 items-center justify-center rounded-lg bg-[#BF0D51] px-4 text-sm font-semibold text-white">{w[2]}</Link>
 <button type="button" onClick={()=>panel.current?.close()} className="mt-3 min-h-11 w-full text-sm font-semibold text-[#BF0D51]">{w[6]}</button>
 </dialog></>;
}

