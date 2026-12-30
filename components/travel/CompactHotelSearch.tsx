'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { BedDouble, Building2, MapPin, Plane, Search, UsersRound, ChevronDown, Minus, Plus, X } from 'lucide-react';
import { addDays, format } from 'date-fns';
import { bookingSearchCopy } from '@/lib/travel/bookingSearchCopy';
import { getNuiteeProviderLocale } from '@/lib/travel/nuiteeWhiteLabel';
import type { TravelLocale } from '@/lib/travel/i18n';
import type { SearchRoom } from '@/lib/travel/nuiteeWidgetOccupancy';
import { FlightSearchDateField } from './FlightSearchDateField';
import { GuestPicker } from './GuestPicker';
import { SearchMaskIndicator } from './SearchMaskIndicator';
import s from './HotelReservation.module.css';
import {hotelUxWords} from './hotelUxWords';
import {searchKindWords} from './hotelSearchKindWords';

export type Prediction = {place_id: string; description: string; hotelId?:string; types?: string[]; structured_formatting?: {main_text?: string; secondary_text?: string}};
type Room = {adults:number;children:(number|null)[]};
const normalizeSearch=(value:string)=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function rankPredictions(rows:Prediction[],query:string){
 const q=normalizeSearch(query),seen=new Set<string>();
 const score=(p:Prediction)=>{const name=normalizeSearch(p.structured_formatting?.main_text||p.description.split(',')[0]),full=normalizeSearch(p.description);return name===q?0:name.startsWith(q)?1:full.startsWith(q)?2:full.includes(q)?3:4;};
 return rows.filter(p=>{if(seen.has(p.place_id))return false;seen.add(p.place_id);return true;}).map((p,i)=>({p,i,score:score(p)})).sort((a,b)=>a.score-b.score||a.i-b.i).map(x=>x.p).slice(0,12);
}
const words:Record<TravelLocale, string[]> = {
 fr:['Destination','Arrivée','Départ','Voyageurs','Adultes','Enfants','Chambre','Ajouter une chambre','Supprimer','Âge','Valider','Fermer','Aucun résultat. Essayez un autre nom ou ajoutez la ville.','Recherche…','Hôtel','Ville'],
 en:['Destination','Check-in','Check-out','Guests','Adults','Children','Room','Add room','Remove','Age','Done','Close','No results. Try another name or add the city.','Searching…','Hotel','City'],
 de:['Reiseziel','Anreise','Abreise','Gäste','Erwachsene','Kinder','Zimmer','Zimmer hinzufügen','Entfernen','Alter','Fertig','Schließen','Keine Ergebnisse. Versuchen Sie einen anderen Namen oder eine Stadt.','Suche…','Hotel','Stadt'],
 tr:['Destinasyon','Giriş','Çıkış','Misafirler','Yetişkinler','Çocuklar','Oda','Oda ekle','Kaldır','Yaş','Tamam','Kapat','Sonuç bulunamadı. Başka bir ad veya şehir deneyin.','Aranıyor…','Otel','Şehir'],
 es:['Destino','Entrada','Salida','Huéspedes','Adultos','Niños','Habitación','Añadir habitación','Eliminar','Edad','Listo','Cerrar','Sin resultados. Prueba otro nombre o añade la ciudad.','Buscando…','Hotel','Ciudad'],
 it:['Destinazione','Arrivo','Partenza','Ospiti','Adulti','Bambini','Camera','Aggiungi camera','Rimuovi','Età','Conferma','Chiudi','Nessun risultato. Prova un altro nome o aggiungi la città.','Ricerca…','Hotel','Città'],
 pt:['Destino','Entrada','Saída','Hóspedes','Adultos','Crianças','Quarto','Adicionar quarto','Remover','Idade','Confirmar','Fechar','Sem resultados. Tente outro nome ou adicione a cidade.','Buscando…','Hotel','Cidade'],
 ru:['Направление','Заезд','Выезд','Гости','Взрослые','Дети','Номер','Добавить номер','Удалить','Возраст','Готово','Закрыть','Ничего не найдено. Попробуйте другое название или добавьте город.','Поиск…','Отель','Город'],
 ar:['الوجهة','الوصول','المغادرة','الضيوف','البالغون','الأطفال','غرفة','إضافة غرفة','إزالة','العمر','تم','إغلاق','لا توجد نتائج. جرّب اسماً آخر أو أضف المدينة.','جارٍ البحث…','فندق','مدينة'],
 zh:['目的地','入住','退房','住客','成人','儿童','客房','添加客房','删除','年龄','完成','关闭','无结果。请尝试其他名称或添加城市。','搜索中…','酒店','城市']
};

export type HotelSearchInitial = {place?:Prediction;checkin:string;checkout:string;rooms:SearchRoom[]};
export function CompactHotelSearch({locale,busy,onSearch,initial,areaLabel='',onAreaSearch}:{locale:TravelLocale;busy:boolean;onSearch:(place:Prediction,checkin:string,checkout:string,rooms:SearchRoom[])=>void;initial?:HotelSearchInitial;areaLabel?:string;onAreaSearch?:(checkin:string,checkout:string,rooms:SearchRoom[])=>void}) {
 const copy=bookingSearchCopy[locale], ux=hotelUxWords(locale);
 const [destination,arrival,departure,guests,adultsLabel,childrenLabel,roomLabel,addRoom,remove,age,done,close,noResults,searching,hotelLabel,cityLabel]=words[locale];
 const extra=searchKindWords[locale];
 const id=useId();
 const input=useRef<HTMLInputElement>(null);
 const blurTimer=useRef<number>();
 const [query,setQuery]=useState(initial?.place?.structured_formatting?.main_text||initial?.place?.description||areaLabel);
 const [areaSelected,setAreaSelected]=useState(!initial?.place&&!!areaLabel&&!!onAreaSearch);
 const [selected,setSelected]=useState<Prediction|null>(initial?.place||null);
 const [focused,setFocused]=useState(false);
 const [predictions,setPredictions]=useState<Prediction[]>([]);
 const [status,setStatus]=useState<'idle'|'loading'|'ready'|'error'>('idle');
 const [option,setOption]=useState(-1);
 const [checkin,setCheckin]=useState(initial?.checkin||'');
 const [checkout,setCheckout]=useState(initial?.checkout||'');
 const [today,setToday]=useState('');
 const [rooms,setRooms]=useState<Room[]>(initial?.rooms||[{adults:2,children:[]}]);
 const [guestOpen,setGuestOpen]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{const now=new Date();setToday(format(now,'yyyy-MM-dd'));if(!initial){setCheckin(format(addDays(now,3),'yyyy-MM-dd'));setCheckout(format(addDays(now,4),'yyyy-MM-dd'));}else if(initial.checkin<format(now,'yyyy-MM-dd')||initial.checkout<=initial.checkin){setCheckin('');setCheckout('');setError(copy.chooseDates);}return()=>window.clearTimeout(blurTimer.current);},[]);
 useEffect(()=>{
   if(!focused||selected||areaSelected||query.trim().length<3){setPredictions([]);setStatus('idle');return;}
   const controller=new AbortController();
   setPredictions([]);setStatus('loading');setOption(-1);
   const timer=window.setTimeout(async()=>{
     try {
       const params=new URLSearchParams({query:query.trim(),language:getNuiteeProviderLocale(locale)});
       const response=await fetch('/v1/places/search?'+params,{signal:controller.signal});
       if(!response.ok)throw Error('search');
       const data=await response.json();
       if(controller.signal.aborted)return;
       const results:Prediction[]=Array.isArray(data.predictions)?data.predictions.filter((p:Prediction)=>typeof p?.place_id==='string'&&typeof p?.description==='string'):[];
       setPredictions(rankPredictions(results,query));setStatus('ready');
     } catch {if(!controller.signal.aborted){setPredictions([]);setStatus('error');}}
   },220);
   return()=>{window.clearTimeout(timer);controller.abort();};
 },[query,locale,focused,selected,areaSelected]);
 function select(p:Prediction){setAreaSelected(false);window.clearTimeout(blurTimer.current);setSelected(p);setQuery(p.structured_formatting?.main_text||p.description);setFocused(false);setOption(-1);setError('');input.current?.blur();}
 const totalAdults=rooms.reduce((n,r)=>n+r.adults,0);
 const totalGuests=totalAdults+rooms.reduce((n,r)=>n+r.children.length,0);
 function updateRoom(i:number,next:Room){setRooms(old=>old.map((r,j)=>i===j?next:r));setError('');}
 function search(e:FormEvent){e.preventDefault();if(busy)return;if(!selected&&!(areaSelected&&onAreaSearch)){setError(extra[3]);setFocused(true);input.current?.focus();return;}if(!checkin||!checkout||checkin<today||checkout<=checkin){setError(copy.chooseDates);return;}if((Date.parse(checkout)-Date.parse(checkin))/86400000>30){setError(ux.dateLimit);return;}if(rooms.some(r=>r.children.some(a=>a===null))){setError(copy.checkGuests);setGuestOpen(true);return;}setError('');const allocation=rooms.map(r=>({adults:r.adults,children:r.children.filter((a):a is number=>a!==null)}));if(selected)onSearch(selected,checkin,checkout,allocation);else if(areaSelected&&onAreaSearch)onAreaSearch(checkin,checkout,allocation);}
 function counter(label:string,value:number,min:number,max:number,update:(n:number)=>void){return <div className={s.nativeCounter}><span>{label}</span><div><button type="button" aria-label={label+' −'} disabled={value<=min} onClick={()=>update(value-1)}><Minus size={18}/></button><output>{value}</output><button type="button" aria-label={label+' +'} disabled={value>=max} onClick={()=>update(value+1)}><Plus size={18}/></button></div></div>}
 const controls=<div className={s.nativeRooms}>
 {rooms.map((r,i)=><section key={i}><div className={s.nativeRoomHeading}><strong>{roomLabel} {i+1}</strong>{i>0&&<button type="button" onClick={()=>setRooms(old=>old.filter((_,j)=>i!==j))}>{remove}</button>}</div>
 {counter(adultsLabel,r.adults,1,r.adults+12-totalAdults,n=>updateRoom(i,{...r,adults:n}))}
 {counter(childrenLabel,r.children.length,0,6,n=>updateRoom(i,{...r,children:n>r.children.length?[...r.children,null]:r.children.slice(0,n)}))}
 {r.children.map((a,j)=><label className={s.nativeAge} key={j}>{age} {j+1}<select value={a??''} onChange={e=>updateRoom(i,{...r,children:r.children.map((v,k)=>j===k?Number(e.target.value):v)})}><option value="" disabled>—</option>{Array.from({length:18},(_,n)=><option key={n} value={n}>{n}</option>)}</select></label>)}
 </section>)}
 <button type="button" className={s.nativeAddRoom} disabled={rooms.length>=6||totalAdults>=12} onClick={()=>setRooms(old=>[...old,{adults:1,children:[]}])}><Plus size={18}/>{addRoom}</button>
 <button type="button" className={s.nativeSubmit} onClick={()=>{if(rooms.some(r=>r.children.some(a=>a===null))){setError(copy.checkGuests);return;}setGuestOpen(false);}}>{done}</button>
 {error&&<p role="alert" className={s.error}>{error}</p>}
 </div>;
 const guestButton=<button type="button" data-travel-guest-trigger="hotel" className={s.nativeGuestButton} aria-haspopup="dialog" aria-expanded={guestOpen} onClick={()=>setGuestOpen(true)}><span className={s.nativeLabel}><UsersRound size={16}/>{guests}</span><span className={s.nativeField}><span>{totalGuests} · {rooms.length} {roomLabel}</span><ChevronDown size={16}/></span></button>;
 const showList=focused&&!selected&&!areaSelected&&query.trim().length>=3;
 return <form className={s.nativeHotelForm} onSubmit={search}>
   <div data-travel-airport-field className={s.nativePlaceField} onClick={e=>{if(e.target instanceof Element&&!e.target.closest('input,[role="option"]'))input.current?.focus();}}>
     <label htmlFor={id} className={s.nativeLabel}><MapPin size={16}/>{ux.searchHotel}</label>
     <div className={s.hotelQuery}>
     <input ref={input} id={id} className={s.nativeField} type="text" autoComplete="off" inputMode="search" autoCorrect="on" spellCheck={false} placeholder={copy.placePlaceholder} value={query}
      role="combobox" aria-autocomplete="list" aria-expanded={showList} aria-busy={status==='loading'} aria-controls={showList?id+'-results':undefined} aria-activedescendant={showList&&predictions[option]?id+'-'+option:undefined}
      onFocus={()=>{window.clearTimeout(blurTimer.current);setFocused(true);}} onBlur={()=>{blurTimer.current=window.setTimeout(()=>setFocused(false),150);}}
      onChange={e=>{setAreaSelected(false);setSelected(null);setQuery(e.target.value);setError('');}}
      onKeyDown={e=>{if(e.key==='Escape'){setFocused(false);input.current?.blur();}else if(e.key==='ArrowDown'){e.preventDefault();setOption(n=>Math.min(n+1,predictions.length-1));}else if(e.key==='ArrowUp'){e.preventDefault();setOption(n=>Math.max(n-1,0));}else if(e.key==='Enter'&&showList){e.preventDefault();if(predictions[option])select(predictions[option]);}}}/>
     {query.length>0&&<button type="button" className={s.clearHotelQuery} aria-label={locale==='fr'?'Effacer la recherche':ux.clear+' · '+ux.searchHotel}
       onMouseDown={e=>e.preventDefault()} onClick={()=>{
         window.clearTimeout(blurTimer.current);
         setAreaSelected(false);setSelected(null);setQuery('');setOption(-1);setPredictions([]);setStatus('idle');setError('');
         input.current?.focus();setFocused(true);
       }}><X size={18} aria-hidden="true"/></button>}
     </div>
     {showList&&<ul data-travel-airport-results id={id+'-results'} role="listbox" aria-label={destination} className={s.nativeSuggestions}>
       {predictions.map((p,i)=>{const isHotel=!!p.hotelId||p.types?.includes('lodging');const isAirport=p.types?.includes('airport');const isCity=p.types?.includes('locality');const isRegion=p.types?.some(t=>['administrative_area_level_1','administrative_area_level_2','country','sublocality','political'].includes(t));const Icon=isHotel?BedDouble:isAirport?Plane:isCity||isRegion?Building2:MapPin;const kind=isHotel?hotelLabel:isAirport?extra[0]:isCity?cityLabel:isRegion?extra[1]:extra[2];return <li id={id+'-'+i} key={p.place_id} role="option" aria-selected={i===option} onMouseDown={e=>e.preventDefault()} onClick={()=>select(p)} className={s.nativeSuggestionRow}>
       <span className={s.nativeSuggestionIcon}><Icon size={21} strokeWidth={1.7}/></span><span className={s.nativeSuggestionText}><strong>{p.structured_formatting?.main_text||p.description.split(',')[0]}</strong><small>{p.structured_formatting?.secondary_text||p.description.split(',').slice(1).join(',').trim()}</small></span><span className={s.nativeSuggestionKind}>{kind}</span></li>})}
       {status==='loading'&&<li className={s.nativeSearchNotice} role="status">{searching}</li>}
       {status==='ready'&&!predictions.length&&<li className={s.nativeSearchNotice} role="status">{noResults}</li>}
       {status==='error'&&<li className={s.nativeSearchNotice} role="status">{copy.searchFailed}</li>}
     </ul>}
   </div>
   <FlightSearchDateField locale={locale} start={checkin} end={checkout} min={today} minimumNights={1} departureLabel={arrival} returnLabel={departure} labelClass={s.nativeLabel} fieldClass={s.nativeField} onChange={(a,b)=>{setCheckin(a);setCheckout(b??'');setError('');}}/>
   {guestButton}<GuestPicker open={guestOpen} title={guests} closeLabel={close} rtl={locale==='ar'} onClose={()=>setGuestOpen(false)}>{controls}</GuestPicker>
   <button type="submit" className={s.nativeSubmit} disabled={busy}>{busy?<SearchMaskIndicator/>:<Search size={20}/>} {busy?searching:copy.hotelSearch}</button>
   {error&&!guestOpen&&<p role="alert" className={s.nativeError}>{error}</p>}
 </form>;
}

