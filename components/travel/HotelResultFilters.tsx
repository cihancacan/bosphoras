'use client';
import {useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {matchingHotelRate,type RateFilterOption} from '@/lib/travel/hotelEngineRateFilters';
import {offerWords,boardLabel,paymentLabel} from './hotelOfferWords';
import {hotelReferencePriceWords} from './hotelReferencePriceWords';
import {hotelDistanceWords} from './hotelDistanceWords';
import {hotelCatalogueWords} from './hotelCatalogueWords';
import {advancedHotelWords} from './advancedHotelWords';
import {selectedHotelFirst} from '@/lib/travel/hotelEngineList';
import {HotelResultsMap} from './HotelResultsMap';
import {hotelMapWords} from './hotelMapWords';
import {hasHotelCoordinates,type HotelMapArea} from '@/lib/travel/hotelEngineMap';
import {SlidersHorizontal,MapPin,List} from 'lucide-react';
import {hotelUxWords} from './hotelUxWords';
import {filtersForNewArea,filterCount,hotelFilterKey,hotelViewKey,type HotelFilterState} from '@/lib/travel/hotelEngineView';
import type {TravelLocale} from '@/lib/travel/i18n';
type RateChoice=RateFilterOption&{node:ReactNode};
export type FilterItem={id:string;name:string;latitude:number|null;longitude:number|null;href:string;photo?:string;stars:number|null;rating:number|null;rates:RateChoice[];amenities:string[];distance:number|null;node:ReactNode;empty:ReactNode;link:ReactNode};
export function HotelResultCard({item,rate,compact=false,highlighted=false,notice}:{item:FilterItem;rate?:RateChoice;compact?:boolean;highlighted?:boolean;notice?:ReactNode}){
 return <article className={'grid w-full min-w-0 items-start gap-3 rounded-xl border bg-white p-3 '+(highlighted?'border-[#BF0D51] ring-1 ring-[#BF0D51] ':'border-[#dce6e9] ')+(compact?'grid-cols-1 sm:grid-cols-[minmax(0,155px)_minmax(0,1fr)]':'grid-cols-1 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)] lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)_minmax(0,210px)]')}>{item.node}<div className={'flex w-full min-w-0 max-w-full flex-col gap-2 border-t border-[#dce6e9] pt-3 [overflow-wrap:anywhere] sm:col-span-2 '+(compact?'':'lg:col-span-1 lg:self-stretch lg:justify-end lg:border-t-0 lg:border-s lg:ps-3 lg:pt-0')}>{notice}{rate?.node??item.empty}{item.link}</div></article>;
}
const words:Record<TravelLocale,readonly string[]>={
fr:['Filtres','Nom de l’hôtel','Budget total maximum','Étoiles minimum','Annulation gratuite','Avec tarif disponible','Recommandés','Prix croissant','Prix décroissant','Meilleures notes','Réinitialiser','affichés sur','Aucun résultat pour ces filtres.','Trier','Tous'],
en:['Filters','Hotel name','Maximum stay budget','Minimum stars','Free cancellation','With available rate','Recommended','Lowest price','Highest price','Top rated','Reset','shown out of','No matching hotels.','Sort','All'],
tr:['Filtreler','Otel adı','En yüksek toplam bütçe','En az yıldız','Ücretsiz iptal','Fiyatı mevcut','Önerilen','En düşük fiyat','En yüksek fiyat','En iyi puan','Sıfırla','gösterilen /','Filtreye uygun otel yok.','Sırala','Tümü'],
de:['Filter','Hotelname','Maximales Gesamtbudget','Mindestens Sterne','Kostenlose Stornierung','Mit verfügbarem Preis','Empfohlen','Niedrigster Preis','Höchster Preis','Beste Bewertungen','Zurücksetzen','von','Keine passenden Hotels.','Sortieren','Alle'],
es:['Filtros','Nombre del hotel','Presupuesto total máximo','Estrellas mínimas','Cancelación gratuita','Con tarifa disponible','Recomendados','Precio menor','Precio mayor','Mejor valorados','Restablecer','de','Sin coincidencias.','Ordenar','Todos'],
it:['Filtri','Nome hotel','Budget totale massimo','Minimo stelle','Cancellazione gratuita','Con tariffa disponibile','Consigliati','Prezzo crescente','Prezzo decrescente','Migliori voti','Reimposta','su','Nessuna corrispondenza.','Ordina','Tutti'],
pt:['Filtros','Nome do hotel','Orçamento total máximo','Mínimo de estrelas','Cancelamento gratuito','Com tarifa disponível','Recomendados','Menor preço','Maior preço','Melhor avaliação','Limpar','de','Nenhum resultado.','Ordenar','Todos'],
ru:['Фильтры','Название отеля','Максимальный бюджет','Минимум звёзд','Бесплатная отмена','С доступной ценой','Рекомендуемые','Сначала дешевле','Сначала дороже','Лучшие оценки','Сбросить','из','Нет подходящих отелей.','Сортировка','Все'],
ar:['الفلاتر','اسم الفندق','الميزانية الإجمالية القصوى','الحد الأدنى للنجوم','إلغاء مجاني','مع سعر متاح','موصى بها','الأقل سعراً','الأعلى سعراً','الأعلى تقييماً','إعادة ضبط','من','لا توجد نتائج مطابقة.','ترتيب','الكل'],
zh:['筛选','酒店名称','最高总预算','最低星级','免费取消','有可用价格','推荐','价格最低','价格最高','评分最高','重置','/','没有匹配的酒店。','排序','全部']
};
const blank:HotelFilterState={name:'',budget:'',stars:'0',refund:false,priced:false,sort:'0',nightly:'',minRating:'0',amenities:[],maxDistance:'',board:'',payment:''};
function readState(key:string):HotelFilterState{
 try{const v=JSON.parse(sessionStorage.getItem('bosphoras-preview-filters:'+key)||'null');if(!v)return {...blank};return Object.fromEntries(Object.entries(blank).map(([k,d])=>[k,Array.isArray(d)?(Array.isArray(v[k])?v[k].filter((a:unknown)=>typeof a==='string').slice(0,40):[]):typeof v[k]===typeof d?v[k]:d])) as HotelFilterState;}catch{return {...blank};}
}
export function HotelResultFilters({items,locale,currency,cacheKey,pinnedId='',nights,hasDistances=false,returnHotel='',mapContext='',mapArea,initialMapOpen=false}:{items:FilterItem[];locale:TravelLocale;currency:string;cacheKey:string;pinnedId?:string;nights:number;hasDistances?:boolean;returnHotel?:string;mapContext?:string;mapArea?:HotelMapArea;initialMapOpen?:boolean}){
 const w=words[locale],ux=hotelUxWords(locale),extra=advancedHotelWords[locale],geo=hotelDistanceWords[locale],ow=offerWords[locale];
 const [filters,setFilters]=useState<HotelFilterState>(blank),[open,setOpen]=useState(false),[mapOpen,setMapOpen]=useState(!!mapArea||initialMapOpen),[highlight,setHighlight]=useState(''),[restoredKey,setRestoredKey]=useState('');
 const viewKey=hotelViewKey(mapContext),viewStorage='bosphoras-hotel-view:'+viewKey,scrollRef=useRef(0);
 const update=<K extends keyof HotelFilterState>(key:K,value:HotelFilterState[K])=>setFilters(old=>({...old,[key]:value}));
 const {name,budget,stars,refund,priced,sort,nightly,minRating,amenities,maxDistance,board,payment}=filters;
 useEffect(()=>{
  setFilters(readState(cacheKey));
  try{const v=JSON.parse(sessionStorage.getItem(viewStorage)||'null');setMapOpen(initialMapOpen|| (typeof v?.mapOpen==='boolean'?v.mapOpen:!!mapArea));setHighlight(typeof v?.highlight==='string'?v.highlight:'');scrollRef.current=Number.isFinite(v?.scroll)?v.scroll:0;}catch{setMapOpen(!!mapArea||initialMapOpen);}
  setRestoredKey(cacheKey);
 },[cacheKey,viewStorage,mapArea?.lat,mapArea?.lng,mapArea?.radius]);
 useEffect(()=>{if(restoredKey===cacheKey)try{sessionStorage.setItem('bosphoras-preview-filters:'+cacheKey,JSON.stringify(filters));}catch{}},[cacheKey,restoredKey,filters]);
 useEffect(()=>{
  if(restoredKey!==cacheKey)return;
  const save=()=>{try{sessionStorage.setItem(viewStorage,JSON.stringify({mapOpen,highlight,scroll:window.scrollY}));}catch{}};
  // Record the actual scroll before navigating away, including a normal browser back/forward.
  const onClick=(e:MouseEvent)=>{if(e.target instanceof Element&&e.target.closest('a[href]'))save();};
  window.addEventListener('pagehide',save);document.addEventListener('click',onClick,true);
  return()=>{window.removeEventListener('pagehide',save);document.removeEventListener('click',onClick,true);};
 },[viewStorage,cacheKey,restoredKey,mapOpen,highlight]);
 useEffect(()=>{
  if(restoredKey!==cacheKey||!returnHotel)return;
  const frame=requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(scrollRef.current>0)window.scrollTo(0,scrollRef.current);
   else if(!mapOpen)document.getElementById('result-'+returnHotel)?.scrollIntoView({block:'start'});
   const url=new URL(window.location.href);url.searchParams.delete('returnHotel');window.history.replaceState(window.history.state,'',url.toString());
  }));return()=>cancelAnimationFrame(frame);
 },[restoredKey,cacheKey,returnHotel]); // restore on arrival, not on filter edits
 const options=useMemo(()=>[...new Set([...amenities,...[...new Set(items.flatMap(i=>i.amenities))].sort((a,b)=>a.localeCompare(b,locale)).slice(0,40)])],[items,locale,amenities]);
 const boardOptions=[...new Set([board,...items.flatMap(i=>i.rates.map(o=>o.board))].filter(Boolean))];const paymentOptions=[...new Set([payment,...items.flatMap(i=>i.rates.flatMap(o=>o.payments))].filter(Boolean))];
 const normalize=(s:string)=>s.normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase();
 const criteria={board,payment,refund,priced,budget,nightly,nights};
 const active=!!(board||payment||refund||priced||budget||nightly);
 const best=(item:FilterItem)=>matchingHotelRate(item.rates,criteria);
 const matchesProperty=(i:FilterItem)=>normalize(i.name).includes(normalize(name.trim()))&&(stars==='0'||i.stars!==null&&i.stars>=Number(stars))&&(minRating==='0'||i.rating!==null&&i.rating>=Number(minRating))&&(!hasDistances||!maxDistance||i.distance!==null&&i.distance<=Number(maxDistance))&&amenities.every(a=>i.amenities.includes(a));
 const results=items.filter(i=>i.id!==pinnedId&&matchesProperty(i)).map(item=>({item,rate:best(item),excluded:false})).filter(i=>!active||!!i.rate);
 if(sort==='1'||sort==='2')results.sort((a,b)=>a.rate?.price==null?b.rate?.price==null?0:1:b.rate?.price==null?-1:(a.rate.price-b.rate.price)*(sort==='1'?1:-1));if(sort==='3')results.sort((a,b)=>(b.item.rating??-1)-(a.item.rating??-1));if(sort==='4')results.sort((a,b)=>(b.item.stars??-1)-(a.item.stars??-1));if(sort==='5'&&hasDistances)results.sort((a,b)=>a.item.distance===null?b.item.distance===null?0:1:b.item.distance===null?-1:a.item.distance-b.item.distance);
 const pinned=items.find(i=>i.id===pinnedId),pinnedRate=pinned&&best(pinned),excluded=!!pinned&&(!matchesProperty(pinned)||(active&&!pinnedRate));
 const visible=selectedHotelFirst(pinned?[...results,{item:pinned,rate:excluded?matchingHotelRate(pinned.rates,{board:'',payment:'',refund:false,priced:false,budget:'',nightly:'',nights}):pinnedRate,excluded}]:results,pinnedId,r=>r.item.id);
 const mapAvailable=!!mapArea||items.some(i=>hasHotelCoordinates(i.latitude,i.longitude));
 const count=filterCount(filters),mapWords=hotelMapWords[locale];
 function reset(){setFilters({...blank,sort:filters.sort});}
 function toggleMap(next:boolean){setMapOpen(next);setOpen(false);try{sessionStorage.setItem(viewStorage,JSON.stringify({mapOpen:next,highlight,scroll:window.scrollY}));}catch{}}
 function preserveArea(href:string){
  const ctx=href.split('?')[1]||'';
  try{sessionStorage.setItem('bosphoras-preview-filters:'+hotelFilterKey(ctx),JSON.stringify(filtersForNewArea(filters)));sessionStorage.setItem('bosphoras-hotel-view:'+hotelViewKey(ctx),JSON.stringify({mapOpen:true,highlight:'',scroll:0}));}catch{}
 }
 const field='mt-1 min-h-11 w-full min-w-0 rounded-lg border border-[#dce6e9] bg-white px-3 py-2 text-base';
 const check='flex min-h-11 items-center gap-2 text-sm font-medium';
 const points=visible.map(({item,rate})=>({id:item.id,name:item.name,latitude:item.latitude,longitude:item.longitude,price:rate?.price??null,reference:rate?.reference??false,href:item.href,photo:item.photo,rating:item.rating,priceNode:rate?.node}));
 return <div className="min-w-0 space-y-3">
 <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce6e9] bg-white p-3">
  <button type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#dce6e9] px-3 font-semibold"><SlidersHorizontal size={18}/>{w[0]}{count>0&&<span className="rounded-full bg-[#183341] px-2 py-0.5 text-xs text-white">{count}</span>}</button>
  <label className="flex min-w-0 flex-wrap items-center gap-1 text-sm">{w[13]}<select value={sort==='5'&&!hasDistances?'0':sort} onChange={e=>update('sort',e.target.value)} className="min-h-11 max-w-full min-w-0 rounded-lg border bg-white px-2 text-sm">{[w[6],w[7],w[8],w[9],extra[4]].map((n,i)=><option key={i} value={i}>{n}</option>)}{hasDistances&&<option value="5">{geo[0]}</option>}</select></label>
  {mapAvailable&&<div className="flex rounded-lg border border-[#dce6e9] p-0.5" role="group" aria-label={mapWords[0]}><button type="button" aria-pressed={!mapOpen} className={'flex min-h-11 items-center gap-1 rounded-md px-3 text-sm font-semibold '+(!mapOpen?'bg-[#183341] text-white':'text-[#183341]')} onClick={()=>toggleMap(false)}><List size={17}/>{ux.list}</button><button type="button" aria-pressed={mapOpen} className={'flex min-h-11 items-center gap-1 rounded-md px-3 text-sm font-semibold '+(mapOpen?'bg-[#183341] text-white':'text-[#183341]')} onClick={()=>toggleMap(true)}><MapPin size={17}/>{ux.map}</button></div>}
 </div>
 {open&&<section aria-label={w[0]} className="min-w-0 rounded-xl border border-[#dce6e9] bg-white p-4">
  <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">{w[0]} · {ux.page}</h2><button type="button" onClick={reset} className="min-h-11 text-sm font-semibold text-[#BF0D51] underline">{ux.clear}</button></div>
  <div className="grid gap-3 sm:grid-cols-3">
   <label className="block text-sm font-semibold">{w[2]} ({currency})<input type="number" min="0" value={budget} onChange={e=>update('budget',e.target.value)} className={field}/></label>
   <label className="block text-sm font-semibold">{w[3]}<select value={stars} onChange={e=>update('stars',e.target.value)} className={field}><option value="0">{w[14]}</option>{[1,2,3,4,5].map(n=><option value={n} key={n}>{n} ★</option>)}</select></label>
   <label className="block text-sm font-semibold">{extra[1]}<select value={minRating} onChange={e=>update('minRating',e.target.value)} className={field}><option value="0">{w[14]}</option>{[7,8,9].map(n=><option value={n} key={n}>{n}+</option>)}</select></label>
  </div>
  <div className="mt-2 flex flex-wrap gap-x-5"><label className={check}><input type="checkbox" checked={refund} onChange={e=>update('refund',e.target.checked)}/>{extra[5]}</label><label className={check}><input type="checkbox" checked={board==='BI'} onChange={e=>update('board',e.target.checked?'BI':'')}/>{boardLabel(locale,'BI','Breakfast')}</label></div>
  <details className="mt-2 border-t pt-2"><summary className="min-h-11 cursor-pointer py-2 font-semibold">{ux.more}</summary><div className="mt-2 grid gap-3 sm:grid-cols-3">
   <label className="block text-sm font-semibold">{w[1]}<input value={name} onChange={e=>update('name',e.target.value)} className={field}/></label>
   <label className="block text-sm font-semibold">{extra[0]} ({currency})<input type="number" min="0" value={nightly} onChange={e=>update('nightly',e.target.value)} className={field}/></label>
   {hasDistances&&<label className="block text-sm font-semibold">{geo[1]}<select value={maxDistance} onChange={e=>update('maxDistance',e.target.value)} className={field}><option value="">{w[14]}</option>{[1,2,3,5,10].map(n=><option key={n} value={n}>{n} km</option>)}</select></label>}
   {boardOptions.length>0&&<label className="block text-sm font-semibold">{ow[0]}<select value={board} onChange={e=>update('board',e.target.value)} className={field}><option value="">{w[14]}</option>{boardOptions.map(b=><option value={b} key={b}>{boardLabel(locale,b,b)}</option>)}</select></label>}
   {paymentOptions.length>0&&<label className="block text-sm font-semibold">{ow[1]}<select value={payment} onChange={e=>update('payment',e.target.value)} className={field}><option value="">{w[14]}</option>{paymentOptions.map(p=><option value={p} key={p}>{paymentLabel(locale,p)}</option>)}</select></label>}
   <label className={check}><input type="checkbox" checked={priced} onChange={e=>update('priced',e.target.checked)}/>{hotelCatalogueWords[locale][7]}</label>
   {options.length>0&&<fieldset className="min-w-0 space-y-2 sm:col-span-3"><legend className="text-sm font-semibold">{extra[2]}</legend><div className="grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-3">{options.map(a=><label key={a} className={check+' min-w-0 break-words'}><input type="checkbox" className="shrink-0" checked={amenities.includes(a)} onChange={e=>update('amenities',e.target.checked?[...amenities,a]:amenities.filter(x=>x!==a))}/><span className="min-w-0">{a}</span></label>)}</div></fieldset>}
  </div></details>
  <button type="button" className="mt-2 min-h-11 w-full rounded-lg bg-[#183341] px-4 text-sm font-semibold text-white sm:w-auto" onClick={()=>setOpen(false)}>{ux.close}</button>
 </section>}
 <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm font-semibold">{visible.length} {w[11]} {items.length} · {ux.page}</p>{count>0&&<button type="button" onClick={reset} className="min-h-11 text-sm font-semibold text-[#BF0D51] underline">{ux.clear}</button>}</div>
 {items.some(i=>i.rates.some(o=>o.reference))&&<p className="text-xs text-[#576b77]">{hotelReferencePriceWords[locale][2]}</p>}
 <div className={mapAvailable&&mapOpen?'grid min-w-0 items-start gap-3 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]':'min-w-0'}>
  <section className={'min-w-0 space-y-3 '+(mapAvailable&&mapOpen?'hidden lg:block':'')}>
   {visible.map(({item,rate,excluded})=><div id={'result-'+item.id} className="scroll-mt-36" key={item.id} onPointerEnter={()=>setHighlight(item.id)} onPointerLeave={()=>setHighlight('')} onFocus={()=>setHighlight(item.id)}><HotelResultCard item={item} rate={rate} compact={mapOpen} highlighted={highlight===item.id&&mapOpen} notice={excluded?<div className="rounded-lg bg-[#f5f7f8] p-2 text-xs">{ux.pinnedExcluded} <button type="button" onClick={reset} className="font-semibold text-[#BF0D51] underline">{ux.clear}</button></div>:mapOpen&&!hasHotelCoordinates(item.latitude,item.longitude)?<p className="text-xs text-[#576b77]">{ux.missingLocation}</p>:undefined}/></div>)}
   {!visible.length&&<div className="rounded-lg border bg-white p-4"><p>{w[12]}</p><button type="button" onClick={reset} className="mt-2 min-h-11 font-semibold text-[#BF0D51] underline">{ux.clear}</button></div>}
  </section>
  {mapAvailable&&<div className={mapOpen?'min-w-0 lg:sticky lg:top-32':'hidden'}><HotelResultsMap key={viewKey} enabled={mapOpen} points={points} anchorPoints={items.map(item=>({id:item.id,name:item.name,latitude:item.latitude,longitude:item.longitude,price:null,reference:false,href:item.href}))} locale={locale} currency={currency} context={mapContext} area={mapArea} pinnedId={pinnedId} highlightedId={highlight} onSelect={setHighlight} onAreaSearch={preserveArea}/></div>}
 </div>
 </div>;
}

