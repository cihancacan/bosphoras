import {hotelDescriptionText} from '@/lib/travel/hotelEngineContent';
import {AmenityIcon} from './HotelVisuals';
import styles from './HotelDetailLayout.module.css';
import type {TravelLocale} from '@/lib/travel/i18n';
import type {RoomFacts} from '@/lib/travel/hotelEngineSupplier';
import {RoomGallery} from './HotelEnginePhotos';
import {UsersRound,BedDouble} from 'lucide-react';
import {roomWords} from './hotelRoomWords';
export function RoomOverview({room,name,locale,priority=false,eager=false}:{priority?:boolean;eager?:boolean;room:RoomFacts|null;name:string;locale:TravelLocale}){
 const w=roomWords[locale];
 const shortName=name.length>65&&name.includes(",")?name.split(",")[0].trim()||name:name;
 const longName=shortName!==name;
 return <div className="grid min-w-0 content-start gap-3 min-[440px]:grid-cols-[minmax(0,180px)_minmax(0,1fr)] sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)] lg:grid-cols-1">
 <RoomGallery key={JSON.stringify([room?.id,room?.photos])} priority={priority} eager={eager} photos={room?.photos||[]} name={name} locale={locale}/>
 <div className="min-w-0 space-y-2 [overflow-wrap:anywhere]"><h3 className="text-lg font-bold leading-snug">{shortName}</h3>
 {room?.capacity!=null&&<p className="flex items-start gap-2 text-sm text-[#465c68]"><UsersRound size={16} className="mt-0.5 shrink-0" aria-hidden="true"/>{w[3]}: {room.capacity}</p>}
 {!!room?.bedNames.length&&<p className="flex items-start gap-2 break-words text-sm text-[#465c68]"><BedDouble size={16} className="mt-0.5 shrink-0" aria-hidden="true"/><span>{room.bedNames.join(' · ')}</span></p>}
 {!!room?.amenities.length&&<div className={styles.roomAmenities}>{room.amenities.slice(0,3).map(a=><span key={a}><AmenityIcon name={a} size={15}/>{a}</span>)}</div>}
 {(longName||room&&(room.description||room.amenities.length>3))&&<details className="text-sm"><summary className="cursor-pointer font-semibold text-[#BF0D51]">{w[2]}</summary>{longName&&<p className="mt-2 break-words text-xs text-[#465c68]">{name}</p>}{room?.description&&<p className="mt-2 whitespace-pre-line break-words text-[#465c68]">{hotelDescriptionText(room.description)}</p>}{!!room?.amenities.length&&<div className="mt-2"><p className="font-semibold">{w[4]}</p><div className={styles.roomAmenities}>{room.amenities.map(a=><span key={a}><AmenityIcon name={a} size={15}/>{a}</span>)}</div></div>}</details>}
 </div></div>;
}
export {RoomCatalogue} from './HotelRoomCatalogue';



