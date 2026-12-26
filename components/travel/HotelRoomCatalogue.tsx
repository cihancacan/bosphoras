'use client';
import {hotelDescriptionText} from '@/lib/travel/hotelEngineContent';
import {AmenityIcon} from './HotelVisuals';
import styles from './HotelDetailLayout.module.css';
import {useState} from 'react';
import type {TravelLocale} from '@/lib/travel/i18n';
import type {RoomFacts} from '@/lib/travel/hotelEngineSupplier';
import {RoomGallery} from './HotelEnginePhotos';
import {roomWords} from './hotelRoomWords';
const labels:Record<TravelLocale,readonly [string,string]>={
fr:['Voir plus de chambres','Voir moins'],en:['Show more rooms','Show fewer'],tr:['Daha fazla oda göster','Daha az göster'],de:['Weitere Zimmer anzeigen','Weniger anzeigen'],es:['Ver más habitaciones','Ver menos'],it:['Mostra altre camere','Mostra meno'],pt:['Ver mais quartos','Ver menos'],ru:['Показать больше номеров','Показать меньше'],ar:['عرض المزيد من الغرف','عرض أقل'],zh:['显示更多客房','收起']
};
export function RoomCatalogue({rooms,locale,embedded=false}:{rooms:RoomFacts[];locale:TravelLocale;embedded?:boolean}){
 const w=roomWords[locale], labelsForLocale=labels[locale];
 const [limit,setLimit]=useState(6);const visible=rooms.slice(0,limit);
 if(!rooms.length)return null;
 return <section className="mt-5 space-y-3">{!embedded&&<h2 className="text-xl font-bold">{w[0]} ({rooms.length})</h2>}<p className="text-sm text-[#576b77]">{w[1]}</p><div className="grid gap-3 lg:grid-cols-2">{visible.map((room,i)=><article key={room.id||i} className="min-w-0 rounded-xl border border-[#dce6e9] bg-white p-3"><div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)]"><RoomGallery photos={room.photos} name={room.name} locale={locale}/><div className="min-w-0 space-y-2"><h3 className="break-words text-lg font-bold">{room.name}</h3>{room.capacity!=null&&<p className="text-sm text-[#465c68]">{w[3]}: {room.capacity}</p>}{room.bedNames.length>0&&<p className="break-words text-sm text-[#465c68]">{room.bedNames.join(' · ')}</p>}{room.amenities.length>0&&<div className={styles.roomAmenities}>{room.amenities.slice(0,3).map(a=><span key={a}><AmenityIcon name={a} size={15}/>{a}</span>)}</div>}{(room.description||room.amenities.length>3)&&<details className="text-sm"><summary className="cursor-pointer font-semibold text-[#BF0D51]">{w[2]}</summary>{room.description&&<p className="mt-2 whitespace-pre-line break-words text-[#465c68]">{hotelDescriptionText(room.description)}</p>}{room.amenities.length>0&&<div className="mt-2"><p className="font-semibold">{w[4]}</p><div className={styles.roomAmenities}>{room.amenities.map(a=><span key={a}><AmenityIcon name={a} size={15}/>{a}</span>)}</div></div>}</details>}</div></div></article>)}</div>{rooms.length>6&&<div className="flex flex-wrap items-center justify-center gap-3"><span className="text-xs text-[#576b77]" aria-live="polite">{visible.length} / {rooms.length}</span>{limit<rooms.length&&<button type="button" className="min-h-11 rounded-lg border border-[#BF0D51] bg-white px-5 py-2 text-sm font-semibold text-[#BF0D51]" onClick={()=>setLimit(n=>n+6)}>{labelsForLocale[0]}</button>}{limit>6&&<button type="button" className="min-h-11 rounded-lg px-4 text-sm font-semibold text-[#BF0D51]" onClick={()=>setLimit(6)}>{labelsForLocale[1]}</button>}</div>}</section>;
}


