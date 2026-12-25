import type {TravelLocale} from '@/lib/travel/i18n';
import type {RoomFacts} from '@/lib/travel/hotelEngineSupplier';
import {RoomGallery} from './HotelEnginePhotos';
import {roomWords} from './hotelRoomWords';
export function RoomOverview({room,name,locale,priority=false,eager=false}:{priority?:boolean;eager?:boolean;room:RoomFacts|null;name:string;locale:TravelLocale}){
 const w=roomWords[locale];
 return <div className="grid min-w-0 content-start gap-3 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)] lg:grid-cols-1">
 <RoomGallery key={JSON.stringify([room?.id,room?.photos])} priority={priority} eager={eager} photos={room?.photos||[]} name={name} locale={locale}/>
 <div className="min-w-0 space-y-2 [overflow-wrap:anywhere]"><h3 className="text-lg font-bold leading-snug">{name}</h3>
 {room?.capacity!=null&&<p className="text-sm text-[#465c68]">{w[3]}: {room.capacity}</p>}
 {!!room?.bedNames.length&&<p className="break-words text-sm text-[#465c68]">{room.bedNames.join(' · ')}</p>}
 {!!room?.amenities.length&&<p className="break-words text-xs text-[#576b77]">{room.amenities.slice(0,3).join(' · ')}</p>}
 {room&&(room.description||room.amenities.length>3)&&<details className="text-sm"><summary className="cursor-pointer font-semibold text-[#BF0D51]">{w[2]}</summary>{room.description&&<p className="mt-2 whitespace-pre-line break-words text-[#465c68]">{room.description}</p>}{room.amenities.length>0&&<div className="mt-2"><p className="font-semibold">{w[4]}</p><p className="break-words text-[#465c68]">{room.amenities.join(' · ')}</p></div>}</details>}
 </div></div>;
}
export {RoomCatalogue} from './HotelRoomCatalogue';

