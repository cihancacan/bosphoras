import type {TravelLocale} from '@/lib/travel/i18n';
import type {RoomFacts} from '@/lib/travel/hotelEngineSupplier';
import {RoomGallery} from './HotelEnginePhotos';
import {roomWords} from './hotelRoomWords';
export function RoomOverview({room,name,locale}:{room:RoomFacts|null;name:string;locale:TravelLocale}){
 const w=roomWords[locale];
 return <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)]">
 <RoomGallery photos={room?.photos||[]} name={name} locale={locale}/>
 <div className="min-w-0 space-y-2"><h3 className="break-words text-lg font-bold">{name}</h3>
 {room?.capacity!=null&&<p className="text-sm text-[#465c68]">{w[3]}: {room.capacity}</p>}
 {!!room?.bedNames.length&&<p className="break-words text-sm text-[#465c68]">{room.bedNames.join(' · ')}</p>}
 {!!room?.amenities.length&&<p className="break-words text-xs text-[#576b77]">{room.amenities.slice(0,3).join(' · ')}</p>}
 {room&&(room.description||room.amenities.length>3)&&<details className="text-sm"><summary className="cursor-pointer font-semibold text-[#BF0D51]">{w[2]}</summary>{room.description&&<p className="mt-2 whitespace-pre-line break-words text-[#465c68]">{room.description}</p>}{room.amenities.length>0&&<div className="mt-2"><p className="font-semibold">{w[4]}</p><p className="break-words text-[#465c68]">{room.amenities.join(' · ')}</p></div>}</details>}
 </div></div>;
}
export function RoomCatalogue({rooms,locale}:{rooms:RoomFacts[];locale:TravelLocale}){
 const w=roomWords[locale];if(!rooms.length)return null;
 return <section className="mt-5 space-y-3"><h2 className="text-xl font-bold">{w[0]}</h2><p className="text-sm text-[#576b77]">{w[1]}</p><div className="grid gap-3 lg:grid-cols-2">{rooms.map((room,i)=><article key={room.id||i} className="min-w-0 rounded-xl border border-[#dce6e9] bg-white p-3"><RoomOverview room={room} name={room.name} locale={locale}/></article>)}</div></section>;
}
