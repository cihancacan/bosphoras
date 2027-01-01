'use client';
import {trackConversion} from '@/lib/conversionAnalytics';
import {useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {writeRoomCriteria} from '@/lib/travel/hotelEngineRoomOffers';
import {matchingHotelRate,type RateFilterOption} from '@/lib/travel/hotelEngineRateFilters';
import {boardLabel,paymentLabel} from './hotelOfferWords';
import {hotelReferencePriceWords} from './hotelReferencePriceWords';
import {hotelDistanceWords} from './hotelDistanceWords';
import {hotelCatalogueWords} from './hotelCatalogueWords';
import {advancedHotelWords} from './advancedHotelWords';
import {selectedHotelFirst} from '@/lib/travel/hotelEngineList';
import {HotelResultsMap} from './HotelResultsMap';
import {hotelMapWords} from './hotelMapWords';
import {hasHotelCoordinates,fitHotelMap,project,TILE,areaFromView,viewportHotels,type HotelMapWindow,type HotelMapArea} from '@/lib/travel/hotelEngineMap';
import {SlidersHorizontal,MapPin,List,Map as MapIcon,Search,ChevronDown,X,ArrowDownUp,LoaderCircle,Plus,Star,Wallet,Check,ShieldCheck,Coffee} from 'lucide-react';
import {hotelUxWords} from './hotelUxWords';
import {filtersForNewArea,filterCount,hotelFilterKey,hotelViewKey,type HotelFilterState} from '@/lib/travel/hotelEngineView';
import type {TravelLocale} from '@/lib/travel/i18n';
import layout from './HotelResultLayout.module.css';
import {useHotelListing} from './useHotelListing';
import {mergeListingHotels,type ListingHotel,type ListingRate} from '@/lib/travel/hotelEngineListing';
import {hotelDistanceKm} from '@/lib/travel/hotelEngineDistance';
import {HotelListingCard} from './HotelListingCard';
import {listingStatusWords} from './hotelListingWords';
import {HotelSelect} from './HotelVisuals';
import {PROPERTY_TYPES,MEAL_GROUPS,starValues,type SupplierFacility} from '@/lib/travel/hotelEngineFacets';
import {hotelFilterCopy} from './hotelFilterCopy';
import {HotelClubPanel} from './HotelClubPanel';

type RateChoice=ListingRate;
export type FilterItem=ListingHotel&{href:string;distance:number|null;rates:RateChoice[];status?:string};
/** Preserve the separate, fictional Club design fixture; live results use HotelListingCard. */
type LegacyRateChoice=RateFilterOption&{node:ReactNode};
type LegacyFilterItem={id:string;name:string;latitude:number|null;longitude:number|null;href:string;photo?:string;photos?:string[];address?:string;reviewCount?:number|null;stars:number|null;rating:number|null;rates:LegacyRateChoice[];amenities:string[];distance:number|null;node:ReactNode;empty:ReactNode;link:ReactNode};
export function HotelResultCard({item,rate,compact=false,highlighted=false,notice}:{item:LegacyFilterItem;rate?:LegacyRateChoice;compact?:boolean;highlighted?:boolean;notice?:ReactNode}){
 return <article className={layout.resultCard+(highlighted?' '+layout.highlighted:'')} data-hotel-result-card data-compact={compact||undefined}>{item.node}<div className={layout.resultPrice}>{notice}{rate?.node??item.empty}{item.link}</div></article>;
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
const blank:HotelFilterState={name:'',budget:'',stars:'0',refund:false,priced:false,sort:'0',nightly:'',minRating:'0',amenities:[],maxDistance:'',board:'',payment:'',facilityIds:[],propertyTypes:[],starBands:[],accessible:false,club:false};
function readState(key:string):HotelFilterState{
 try{const v=JSON.parse(sessionStorage.getItem('bosphoras-preview-filters:'+key)||'null');if(!v)return {...blank};
  const out=Object.fromEntries(Object.entries(blank).map(([k,d])=>[k,Array.isArray(d)?(Array.isArray(v[k])?v[k].filter((a:unknown)=>typeof a==='string').slice(0,40):[]):typeof v[k]===typeof d?v[k]:d])) as HotelFilterState;
  // Migrate the previous minimum-star selection and drop obsolete raw English amenity names.
  if(!out.starBands?.length&&['1','2','3','4','5'].includes(out.stars))out.starBands=[1,2,3,4,5].filter(n=>n>=Number(out.stars)).map(String);
  return {...out,stars:'0',amenities:[]};
 }catch{return {...blank};}
}
export function HotelResultFilters({initialHotels,initialNextOffset,locale,currency,cacheKey,pinnedId='',nights,hasDistances:initialDistances=false,returnHotel='',mapContext='',mapArea,initialMapOpen=false,showClubFilter=false}:{initialHotels:ListingHotel[];initialNextOffset:number|null;locale:TravelLocale;currency:string;cacheKey:string;pinnedId?:string;nights:number;hasDistances?:boolean;returnHotel?:string;mapContext?:string;mapArea?:HotelMapArea;initialMapOpen?:boolean;showClubFilter?:boolean}){
 const w=words[locale],ux=hotelUxWords(locale),extra=advancedHotelWords[locale],geo=hotelDistanceWords[locale];
 const [filters,setFilters]=useState<HotelFilterState>(blank),[open,setOpen]=useState(false),[filtersHidden,setFiltersHidden]=useState(false),[mapOpen,setMapOpen]=useState(!!mapArea||initialMapOpen),[highlight,setHighlight]=useState(''),[restoredKey,setRestoredKey]=useState('');
 const f=hotelFilterCopy(locale);
 const {name,budget,stars,refund,priced,sort,nightly,minRating,maxDistance,board,payment}=filters;
 const facilityIds=filters.facilityIds||[],propertyTypes=filters.propertyTypes||[],starBands=filters.starBands||[],accessible=!!filters.accessible,club=showClubFilter&&!!filters.club;
 const propertyQuery=useMemo(()=>{const q=new URLSearchParams(),star=starValues(starBands,stars);if(facilityIds.length)q.set('facilityIds',[...facilityIds].sort().join(','));if(propertyTypes.length)q.set('hotelTypeIds',[...propertyTypes].sort().join(','));if(star.length)q.set('starRating',star.join(','));if(minRating!=='0')q.set('minRating',minRating);if(accessible)q.set('accessible','1');if(name.trim())q.set('filterName',name.trim());return q.toString();},[facilityIds,propertyTypes,starBands,stars,minRating,accessible,name]);
 const rateQuery=useMemo(()=>{const q=new URLSearchParams();if(board)q.set('rateBoard',board);if(refund)q.set('rateRefund','1');if(board||refund||payment||club)q.set('rateDeep','1');return q.toString();},[board,refund,payment,club]);
 const listing=useHotelListing(initialHotels,initialNextOffset,mapContext,propertyQuery,rateQuery);
 const autoScans=useRef(0);
 const [morePopular,setMorePopular]=useState(false),[moreFacilities,setMoreFacilities]=useState(false),[moreTypes,setMoreTypes]=useState(false),[moreMeals,setMoreMeals]=useState(false);
 const [limit,setLimit]=useState(40),[mapLimit,setMapLimit]=useState(18),[mapWindow,setMapWindow]=useState<HotelMapWindow|null>(null),[selectedMapId,setSelectedMapId]=useState('');
 const anchor=initialHotels.find(h=>h.id===pinnedId)||listing.hotels.find(h=>h.id===pinnedId);
 const context=new URLSearchParams(mapContext);context.delete('hotelId');context.delete('page');context.delete('mapView');
 const cap=Math.min(Number(budget||Infinity),Number(nightly||Infinity)*nights);
 const linkContext=writeRoomCriteria(context,{board,payment,refund,complete:priced,sort:'asc',max:Number.isFinite(cap)&&cap>0?cap:undefined}).toString();
 const hasDistances=initialDistances||!!anchor;
 const catalogue=useMemo(()=>mapOpen?mergeListingHotels(listing.hotels,listing.areaHotels):listing.hotels,[mapOpen,listing.hotels,listing.areaHotels]);
 const items:FilterItem[]=useMemo(()=>catalogue.map(h=>({...h,href:'/travel/hotel/'+h.id+'?'+linkContext,distance:h.id===pinnedId?null:hotelDistanceKm(anchor,h),rates:listing.rates[h.id]||[],status:listing.statuses[h.id]})),[catalogue,listing.rates,listing.statuses,linkContext,pinnedId]);
 const sw=listingStatusWords[locale];
 const viewKey=hotelViewKey(mapContext),viewStorage='bosphoras-hotel-view:'+viewKey,scrollRef=useRef(0),listScroll=useRef(0),mapListRef=useRef<HTMLElement>(null),layoutRef=useRef<HTMLDivElement>(null),filterRef=useRef<HTMLElement|null>(null),restoredReturn=useRef('');
 useEffect(()=>{const summary=document.querySelector<HTMLElement>('[data-hotel-stay-summary]'),root=layoutRef.current;if(!summary||!root)return;const measure=()=>root.style.setProperty('--results-top',`${getComputedStyle(summary).position==='sticky'?Math.ceil(summary.getBoundingClientRect().height)+parseFloat(getComputedStyle(summary).top||'0')+12:Math.ceil(document.querySelector('[data-travel-chrome=top]')?.getBoundingClientRect().height||66)+12}px`);measure();const observer=new ResizeObserver(measure);observer.observe(summary);return()=>observer.disconnect();},[]);
 useEffect(()=>{trackConversion('hotel_results_view',{service_id:'hotels',language:locale});},[locale,cacheKey]);
 const update=<K extends keyof HotelFilterState>(key:K,value:HotelFilterState[K])=>{trackConversion('hotel_filter_change',{service_id:'hotels',language:locale});setFilters(old=>({...old,[key]:value}));};
 useEffect(()=>{
  setFilters(readState(cacheKey));
  try{const v=JSON.parse(sessionStorage.getItem(viewStorage)||'null');setMapOpen(initialMapOpen|| (typeof v?.mapOpen==='boolean'?v.mapOpen:!!mapArea));setHighlight(typeof v?.highlight==='string'?v.highlight:'');scrollRef.current=Number.isFinite(v?.scroll)?v.scroll:0;listScroll.current=Number.isFinite(v?.listScroll)?v.listScroll:scrollRef.current;}catch{setMapOpen(!!mapArea||initialMapOpen);}
  setRestoredKey(cacheKey);
 },[cacheKey,viewStorage,mapArea?.lat,mapArea?.lng,mapArea?.radius]);
 useEffect(()=>{if(restoredKey===cacheKey)try{sessionStorage.setItem('bosphoras-preview-filters:'+cacheKey,JSON.stringify(filters));}catch{}},[cacheKey,restoredKey,filters]);
 useEffect(()=>{
  if(restoredKey!==cacheKey)return;
  const save=()=>{try{sessionStorage.setItem(viewStorage,JSON.stringify({mapOpen,highlight,scroll:window.scrollY,listScroll:listScroll.current}));}catch{}};
  // Record the actual scroll before navigating away, including a normal browser back/forward.
  const onClick=(e:MouseEvent)=>{if(e.target instanceof Element&&e.target.closest('a[href]'))save();};
  window.addEventListener('pagehide',save);document.addEventListener('click',onClick,true);
  return()=>{window.removeEventListener('pagehide',save);document.removeEventListener('click',onClick,true);};
 },[viewStorage,cacheKey,restoredKey,mapOpen,highlight]);
 useEffect(()=>{
  if(restoredKey!==cacheKey||!returnHotel||restoredReturn.current===returnHotel||(!items.some(i=>i.id===returnHotel)&&listing.nextOffset!==null))return;
  const frame=requestAnimationFrame(()=>requestAnimationFrame(()=>{
   restoredReturn.current=returnHotel;
   if(scrollRef.current>0)window.scrollTo(0,scrollRef.current);
   else if(!mapOpen)document.getElementById('result-'+returnHotel)?.scrollIntoView({block:'start'});
   const url=new URL(window.location.href);url.searchParams.delete('returnHotel');window.history.replaceState(window.history.state,'',url.toString());
  }));return()=>cancelAnimationFrame(frame);
 },[restoredKey,cacheKey,returnHotel,items.length,listing.nextOffset]); // restore on arrival, not on filter edits

 const normalize=(s:string)=>s.normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase();
 const criteria={board,payment,refund,priced,budget,nightly,nights,club};
 const active=!!(board||payment||refund||priced||budget||nightly||club);
 const best=(item:FilterItem)=>matchingHotelRate(item.rates,criteria,true);
 const matchesProperty=(i:FilterItem)=>normalize(i.name).includes(normalize(name.trim()))&&(starBands.length?i.stars!==null&&starBands.includes(String(Math.floor(i.stars))):true)&&(minRating==='0'||i.rating!==null&&i.rating>=Number(minRating))&&(!hasDistances||!maxDistance||i.distance!==null&&i.distance<=Number(maxDistance));
 const candidates=items.filter(i=>matchesProperty(i));
 const results=candidates.filter(i=>i.id!==pinnedId).map(item=>({item,rate:best(item),excluded:false})).filter(i=>!active||!!i.rate);
 if(sort==='1'||sort==='2')results.sort((a,b)=>a.rate?.price==null?b.rate?.price==null?0:1:b.rate?.price==null?-1:(a.rate.price-b.rate.price)*(sort==='1'?1:-1));if(sort==='3')results.sort((a,b)=>(b.item.rating??-1)-(a.item.rating??-1));if(sort==='4')results.sort((a,b)=>(b.item.stars??-1)-(a.item.stars??-1));if(sort==='5'&&hasDistances)results.sort((a,b)=>a.item.distance===null?b.item.distance===null?0:1:b.item.distance===null?-1:a.item.distance-b.item.distance);
 const pinned=items.find(i=>i.id===pinnedId),pinnedRate=pinned&&best(pinned),excluded=!!pinned&&(!matchesProperty(pinned)||(active&&!pinnedRate));
 const visible=selectedHotelFirst(pinned&&!excluded?[...results,{item:pinned,rate:pinnedRate,excluded:false}]:results,pinnedId,r=>r.item.id);
 const mapAvailable=!!mapArea||initialHotels.some(i=>hasHotelCoordinates(i.latitude,i.longitude))||items.some(i=>hasHotelCoordinates(i.latitude,i.longitude));
 const count=filterCount(filters),mapWords=hotelMapWords[locale],mapTitle=new URLSearchParams(mapContext).get('name')||mapWords[3];
 // Area discovery is independent of list pagination. Only settled, valid viewports trigger requests.
 const geographicArea=mapOpen&&mapWindow?areaFromView(mapWindow.view,mapWindow.size):null;
 const areaKey=geographicArea?[geographicArea.lat.toFixed(3),geographicArea.lng.toFixed(3),geographicArea.radius].join(':'):'';
 useEffect(()=>{if(mapOpen&&areaKey)void listing.loadArea(geographicArea);else void listing.loadArea(null);},[mapOpen,areaKey,listing.loadArea]);
 useEffect(()=>{autoScans.current=0;setLimit(40);setMapLimit(18);setSelectedMapId('');setHighlight('');listing.setPriority('');},[propertyQuery,board,payment,refund,priced,budget,nightly,club,minRating,maxDistance,listing.setPriority]);
 useEffect(()=>{if(returnHotel){const index=visible.findIndex(v=>v.item.id===returnHotel);if(index>=limit&&!mapOpen)setLimit(index+1);}},[returnHotel,visible.length,limit,mapOpen]);
 // Candidates must pass property filters first; rate-dependent filters are applied once quotes arrive.
 const compareRatePrice=(a:FilterItem,b:FilterItem)=>{const x=best(a)?.price,y=best(b)?.price;return x==null?y==null?0:1:y==null?-1:(x-y)*(sort==='1'?1:-1);};
 const rankedCandidates=[...candidates].sort((a,b)=>sort==='3'?(b.rating??-1)-(a.rating??-1):sort==='4'?(b.stars??-1)-(a.stars??-1):sort==='5'?(a.distance??Infinity)-(b.distance??Infinity):sort==='1'||sort==='2'?compareRatePrice(a,b):0);
 const viewportCandidates=viewportHotels(rankedCandidates,mapWindow,[selectedMapId,pinnedId]);
 const viewportIds=new Set(viewportCandidates.map(i=>i.id));
 const mapResults=visible.filter(v=>!v.excluded&&viewportIds.has(v.item.id));
 const picked=mapResults.find(v=>v.item.id===selectedMapId);
 const mapList=picked?[picked,...mapResults.filter(v=>v.item.id!==selectedMapId)]:mapResults;
 const listVisible=mapOpen?mapList.slice(0,mapLimit):visible.slice(0,limit);
 const rateCandidates=mapOpen?viewportCandidates:rankedCandidates.slice(0,Math.max(limit,40));
 const wantedIds=[...new Set([...(!mapOpen?[pinnedId]:[]),...rateCandidates.map(h=>h.id)].filter(Boolean))].join(',');
 useEffect(()=>listing.wantRates(wantedIds.split(',').filter(Boolean),mapOpen&&!rateQuery),[wantedIds,mapOpen,rateQuery,listing.wantRates]);
 const loadingRates=rateCandidates.some(i=>!i.status||i.status==='loading');
 const more=mapOpen?mapList.length>mapLimit:visible.length>limit||listing.nextOffset!==null;
 // Look one or two pages farther when an offer filter is sparse. Never turn a
 // filter change into thousands of quote requests, and keep manual pagination available.
 useEffect(()=>{if(!mapOpen&&active&&visible.length<6&&!loadingRates&&!listing.loadingPage&&!listing.pageError&&listing.nextOffset!==null&&autoScans.current<2&&listing.hotels.length<=Math.max(limit,40)){autoScans.current++;setLimit(n=>n+40);void listing.loadMore();}},[mapOpen,active,visible.length,loadingRates,listing.loadingPage,listing.pageError,listing.nextOffset,listing.hotels.length,limit,listing.loadMore]);
 function moreHotels(){if(mapOpen){setMapLimit(n=>n+20);return;}setLimit(n=>n+40);if(visible.length<=limit&&listing.nextOffset!==null)void listing.loadMore();}
 function reset(){setFilters({...blank,sort:filters.sort});}
 function toggleMap(next:boolean){if(next)trackConversion('hotel_map_open',{service_id:'hotels',language:locale});if(next)listScroll.current=window.scrollY;setMapOpen(next);setOpen(false);if(!next){setSelectedMapId('');listing.setPriority('');}try{sessionStorage.setItem(viewStorage,JSON.stringify({mapOpen:next,highlight,scroll:next?listScroll.current:window.scrollY,listScroll:listScroll.current}));}catch{}if(!next)requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo(0,listScroll.current)));}
 function selectMapHotel(id:string){setSelectedMapId(id);setHighlight(id);listing.setPriority(id);if(id)mapListRef.current?.scrollTo({top:0,behavior:'auto'});}
 useEffect(()=>{if(!mapOpen||!mapAvailable)return;const before=document.body.style.overflow,previous=document.activeElement as HTMLElement|null;document.body.style.overflow='hidden';layoutRef.current?.querySelector<HTMLElement>('header button')?.focus({preventScroll:true});return()=>{document.body.style.overflow=before;previous?.focus({preventScroll:true});};},[mapOpen,mapAvailable]);
 useEffect(()=>{if(!mapOpen||!mapAvailable)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&layoutRef.current?.contains(document.activeElement)){e.preventDefault();if(open)setOpen(false);else toggleMap(false);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[mapOpen,mapAvailable,open]);
 const filterTarget=useRef('');
 const FilterSurface=open?'dialog':'section';
 const applyLabel={fr:'Appliquer',en:'Apply',tr:'Uygula',ru:'Применить',es:'Aplicar',de:'Anwenden',it:'Applica',pt:'Aplicar',ar:'تطبيق',zh:'应用'}[locale];
 function openFilter(target=''){filterTarget.current=target;setOpen(true);}
 useEffect(()=>{
  const panel=filterRef.current;
  if(!open||!(panel instanceof HTMLDialogElement))return;
  const trigger=document.activeElement as HTMLElement|null;
  const desktop=window.matchMedia('(min-width:1024px)');
  const resize=()=>{if(desktop.matches)setOpen(false);};
  const previous=document.body.style.overflow;
  document.body.style.overflow='hidden';
  panel.showModal();
  desktop.addEventListener('change',resize);
  if(filterTarget.current)panel.querySelector<HTMLElement>('[data-filter-group="'+filterTarget.current+'"]')?.scrollIntoView({block:'start'});
  return()=>{desktop.removeEventListener('change',resize);panel.close();document.body.style.overflow=previous;trigger?.focus({preventScroll:true});};
 },[open]);

 function preserveArea(href:string){
  const ctx=href.split('?')[1]||'';
  try{sessionStorage.setItem('bosphoras-preview-filters:'+hotelFilterKey(ctx),JSON.stringify(filtersForNewArea(filters)));sessionStorage.setItem('bosphoras-hotel-view:'+hotelViewKey(ctx),JSON.stringify({mapOpen:true,highlight:'',scroll:0,listScroll:0}));}catch{}
 }
 const field=layout.field;
 const check=layout.check;
 const points=(mapOpen?mapResults:[]).map(({item,rate,excluded})=>({id:item.id,name:item.name,latitude:item.latitude,longitude:item.longitude,price:rate?.amount??null,reference:!!(rate&&(rate.reference||rate.feesUnknown)),href:item.href,photo:item.photos[0],photos:item.photos,address:[item.address,item.city].filter(Boolean).join(' · '),stars:item.stars,reviewCount:item.reviewCount,amenities:item.amenities.slice(0,2),rating:item.rating,rate,status:item.status,excluded}));
 const initialAnchors=useMemo(()=>initialHotels.map(item=>({id:item.id,name:item.name,latitude:item.latitude,longitude:item.longitude,price:null,reference:false,href:''})),[initialHotels]);
 const coords=initialHotels.flatMap(i=>hasHotelCoordinates(i.latitude,i.longitude)?[{lat:i.latitude!,lng:i.longitude!}]:[]);
 const previewView=fitHotelMap(coords,{width:420,height:300},mapArea),previewPoint=project(previewView,previewView.zoom),tileX=Math.floor(previewPoint.x/TILE),tileY=Math.floor(previewPoint.y/TILE);
 const tileUrl=(process.env.NEXT_PUBLIC_HOTEL_MAP_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png').replace('{z}',String(previewView.zoom)).replace('{x}',String(tileX%(2**previewView.zoom))).replace('{y}',String(Math.min(2**previewView.zoom-1,tileY)));
 const toggleChoice=(key:'facilityIds'|'propertyTypes'|'starBands',value:string,checked:boolean)=>setFilters(old=>({...old,[key]:checked?[...new Set([...(old[key]||[]),value])]:(old[key]||[]).filter(v=>v!==value),...(key==='starBands'?{stars:'0'}:{})}));
 const option=(label:string,checked:boolean,change:(v:boolean)=>void,id?:string)=><label className={check} key={id||label}><input type="checkbox" checked={checked} onChange={e=>change(e.target.checked)}/><span className="min-w-0 break-words">{label}</span></label>;
 const facilityOption=(a:SupplierFacility)=>option(a.label,facilityIds.includes(a.id),v=>toggleChoice('facilityIds',a.id,v),a.id);
 const popularFacilityKeys=['pool','spa','hotTub','gym','family'];
 const primaryFacilities=listing.facilities.filter(a=>popularFacilityKeys.includes(a.key));
 const breakfast=MEAL_GROUPS.breakfast.join(','),dinner=MEAL_GROUPS.dinner.join(','),lunch=MEAL_GROUPS.lunch.join(','),later='PROPERTY_PAY,CREDIT_CARD_SCHEDULED';
 const popular=[option(boardLabel(locale,'BI'),board===breakfast||board==='BI',v=>update('board',v?breakfast:'')),option(extra[5],refund,v=>update('refund',v)),...primaryFacilities.slice(0,2).map(facilityOption),option(f[16],starBands.includes('5')||stars==='5',v=>{setFilters(old=>({...old,stars:'0',starBands:v?[...new Set([...(old.starBands||[]),'5'])]:(old.starBands||[]).filter(x=>x!=='5')}));}),option(f[14],payment===later,v=>update('payment',v?later:'')),...primaryFacilities.slice(2).map(facilityOption),option(boardLabel(locale,'AI'),board==='AI',v=>update('board',v?'AI':'')),...(showClubFilter?[option(f[13],club,v=>update('club',v))]:[])];
 const expandButton=(expanded:boolean,change:(v:boolean)=>void)=><button type="button" className={layout.facetMore} onClick={()=>change(!expanded)} aria-expanded={expanded}>{expanded?f[11]:f[10]}<ChevronDown size={14} className={expanded?'rotate-180':''}/></button>;
 const group=(title:string,children:ReactNode,id?:string)=><section className={layout.facetGroup} data-filter-group={id}><h3>{title}</h3>{children}</section>;
 return <div className={layout.layout+(mapAvailable?' '+layout.hasMap:'')+(mapAvailable&&mapOpen?' '+layout.mapFullscreen+(filtersHidden?' '+layout.filtersHidden:''):'')} ref={layoutRef} data-hotel-results-layout data-map-fullscreen={mapAvailable&&mapOpen} role={mapAvailable&&mapOpen?'region':undefined} aria-label={mapAvailable&&mapOpen?mapWords[3]:undefined}>
 {mapAvailable&&mapOpen&&<header className={layout.mapHeader}><button type="button" aria-label={mapWords[1]} onClick={()=>toggleMap(false)} className={layout.mapClose}><X size={24}/></button><span className={layout.mapTitle}>{mapTitle}</span><button type="button" className={layout.desktopFilterToggle} aria-expanded={!filtersHidden} onClick={()=>setFiltersHidden(v=>!v)}><SlidersHorizontal size={18}/>{w[0]}{count>0?' ('+count+')':''}</button></header>}
 <div className={layout.sidebar}>
  {mapAvailable&&!mapOpen&&<div className={layout.mapPreview}><button type="button" aria-pressed={mapOpen} onClick={()=>toggleMap(!mapOpen)}>{!mapOpen&&<span aria-hidden="true" className={layout.mapPreviewArt} style={{backgroundImage:`url("${tileUrl}")`}}><span className={layout.mapPreviewIcon}><MapPin size={24}/></span></span>}<span className="flex min-h-11 items-center justify-center gap-2 px-2 py-2">{mapOpen?<List size={18}/>:<MapIcon size={18}/>} {mapOpen?ux.list:mapWords[0]}</span></button>{!mapOpen&&<a className={layout.mapPreviewCredit} href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap{process.env.NEXT_PUBLIC_HOTEL_MAP_ATTRIBUTION?' · '+process.env.NEXT_PUBLIC_HOTEL_MAP_ATTRIBUTION:''}</a>}</div>}
  <div className={layout.mobileControls} aria-label={w[0]}><button type="button" aria-expanded={open} aria-controls="hotel-filter-panel" onClick={()=>openFilter()}><SlidersHorizontal size={17}/>{w[0]}{count>0&&<span className="rounded-full bg-[#183341] px-2 py-0.5 text-xs text-white">{count}</span>}</button>
   <button type="button" aria-expanded={open} onClick={()=>openFilter('budget')}>{w[2]}<ChevronDown size={14}/></button><button type="button" aria-expanded={open} onClick={()=>openFilter('rating')}>{extra[1]}<ChevronDown size={14}/></button><button type="button" aria-expanded={open} onClick={()=>openFilter('popular')}>{f[0]}<ChevronDown size={14}/></button><button type="button" aria-expanded={open} onClick={()=>openFilter('amenities')}>{extra[2]}<ChevronDown size={14}/></button></div>
  <FilterSurface ref={(node:HTMLElement|null)=>{filterRef.current=node;}} onCancel={(event:React.SyntheticEvent)=>{event.preventDefault();setOpen(false);}} id="hotel-filter-panel" aria-label={w[0]} className={layout.filterPanel+(open?' '+layout.filterPanelOpen:'')} data-hotel-filter-scroll tabIndex={open?undefined:0}>
  <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-base font-bold"><SlidersHorizontal size={17}/>{w[0]}{count>0?` (${count})`:""}</h2>{open&&<button type="button" className={layout.dismissFilters} aria-label={ux.close} onClick={()=>setOpen(false)}><X size={22}/></button>}{!open&&<button type="button" onClick={reset} className={layout.resetButton}>{ux.clear}</button>}</div>
  <div className={layout.filterBody}>
   <label className="block text-sm font-semibold">{w[1]}<span className="relative mt-1 block"><Search size={17} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[#576b77]"/><input value={name} onChange={e=>update('name',e.target.value)} className={layout.field+' '+layout.searchField}/></span></label>
   {group(f[0],<>{popular.slice(0,morePopular?popular.length:6)}{popular.length>6&&expandButton(morePopular,setMorePopular)}</>,'popular')}
   {group(f[22]+' ('+currency+')',<><input type="number" min="0" aria-label={f[22]+' ('+currency+')'} value={nightly} onChange={e=>update('nightly',e.target.value)} className={field}/><label className="mt-3 block">{f[23]} ({currency})<input type="number" min="0" value={budget} onChange={e=>update('budget',e.target.value)} className={field}/></label></>,'budget')}
   {group(f[2],<>{[5,4,3,2,1].map(n=>option(String(n)+' ★',starBands.includes(String(n)),v=>toggleChoice('starBands',String(n),v),'star'+n))}</>,'stars')}
   {group(f[3],<div role="radiogroup" aria-label={f[3]}>{[['0',w[14]],['9',f[21]+' 9+'],['8',f[20]+' 8+'],['7',f[19]+' 7+']].map(([value,label])=><label key={value} className={layout.facetRadio}><input type="radio" name="hotel-rating-filter" value={value} checked={minRating===value} onChange={()=>update('minRating',value)}/>{label}</label>)}</div>,'rating')}
   {group(f[1],<>{PROPERTY_TYPES.slice(0,moreTypes?PROPERTY_TYPES.length:5).map((id,i)=>option(f[25+i],propertyTypes.includes(String(id)),v=>toggleChoice('propertyTypes',String(id),v),String(id)))}{expandButton(moreTypes,setMoreTypes)}</>,'types')}
   {group(f[4],<>{listing.facetsLoading?<p className={layout.progress}><LoaderCircle size={14} className="motion-safe:animate-spin"/>{f[17]}</p>:listing.facetsError?<p className="text-xs text-[#64748b]">{f[18]} <button type="button" onClick={listing.loadFacets} className={layout.facetMore}>{ux.retry}</button></p>:<>{listing.facilities.slice(0,moreFacilities?listing.facilities.length:8).map(facilityOption)}{listing.facilities.length>8&&expandButton(moreFacilities,setMoreFacilities)}{!listing.facilities.length&&<p className="text-xs text-[#64748b]">{f[18]}</p>}</>}</>,'amenities')}
   {group(f[5],<div role="radiogroup" aria-label={f[5]}>{[['',w[14]],[breakfast,boardLabel(locale,'BI')],['RO',boardLabel(locale,'RO')],['HB',boardLabel(locale,'HB')],['FB',boardLabel(locale,'FB')],['AI',boardLabel(locale,'AI')],...(moreMeals?[[dinner,boardLabel(locale,'DI')],[lunch,boardLabel(locale,'LI')],['BDI',boardLabel(locale,'BDI')],['BLI',boardLabel(locale,'BLI')],['LDI',boardLabel(locale,'LDI')]]:[])].map(([value,label])=><label key={value} className={layout.facetRadio}><input type="radio" name="hotel-board-filter" value={value} checked={board===value||(value===breakfast&&board==='BI')} onChange={()=>update('board',value)}/>{label}</label>)}{expandButton(moreMeals,setMoreMeals)}</div>,'meals')}
   {group(f[6],<div role="radiogroup" aria-label={f[6]}>{[['',w[14]],[later,f[14]],['PROPERTY_PAY',paymentLabel(locale,'PROPERTY_PAY')],['NUITEE_PAY',paymentLabel(locale,'NUITEE_PAY')],['CREDIT_CARD_SCHEDULED',paymentLabel(locale,'CREDIT_CARD_SCHEDULED')]].map(([value,label])=><label key={value} className={layout.facetRadio}><input type="radio" name="hotel-payment-filter" value={value} checked={payment===value} onChange={()=>update('payment',value)}/>{label}</label>)}</div>,'payment')}
   {group(f[7],option(extra[5],refund,v=>update('refund',v)),'cancellation')}
   {group(f[8],option(f[12],priced,v=>update('priced',v)),'availability')}
   {group(f[9],option(f[15],accessible,v=>update('accessible',v)),'accessibility')}
   {showClubFilter&&group('Bosphoras Club',option(f[13],club,v=>update('club',v)),'club')}
   {hasDistances&&group(geo[1],<HotelSelect aria-label={geo[1]} value={maxDistance} onChange={e=>update('maxDistance',e.target.value)} className={field}><option value="">{w[14]}</option>{[1,2,3,5,10].map(n=><option key={n} value={n}>{n} km</option>)}</HotelSelect>,'distance')}
  </div>
  {open&&<div className={layout.filterActions}>
   <button type="button" onClick={reset} className={layout.resetButton}>{ux.clear}</button>
   <button type="button" className={layout.closeFilters} onClick={()=>setOpen(false)}>{applyLabel}{count>0?' ('+count+')':''}</button>
  </div>}
 </FilterSurface>
 </div>
 <div className={layout.results}>
 <div className={layout.resultToolbar}><div className="min-w-0"><p role="status" className="text-sm font-semibold">{!visible.length&&!mapOpen&&(loadingRates||listing.loadingPage)?sw[2]:new Intl.NumberFormat(locale).format(mapOpen?mapResults.length:visible.length)+' '+(locale==='fr'&&(mapOpen?mapResults.length:visible.length)===1?'hôtel':sw[0])+(!mapOpen&&listing.nextOffset!==null&&visible.length?' +':'')}</p>{!mapOpen&&(listing.loadingPage||listing.areaLoading||loadingRates)&&<p className={layout.progress}><LoaderCircle size={14} className="motion-safe:animate-spin"/>{listing.loadingPage||listing.areaLoading?sw[1]:sw[2]}</p>}</div><label className={layout.sortControl}><ArrowDownUp size={17} aria-hidden="true"/><span className="sr-only">{w[13]}</span><HotelSelect value={sort==='5'&&!hasDistances?'0':sort} onChange={e=>update('sort',e.target.value)} className={layout.sortSelect}>{[w[6],w[7],w[8],w[9],extra[4]].map((n,i)=><option key={i} value={i}>{n}</option>)}{hasDistances&&<option value="5">{geo[0]}</option>}</HotelSelect></label></div>

 <div className={layout.resultColumns+(mapAvailable&&mapOpen?' '+layout.mapColumns:'')}>
  <section ref={mapListRef} className={layout.resultList+(mapAvailable&&mapOpen?' '+layout.mobileHidden:'')}>
   {listVisible.map(({item,rate,excluded})=><div id={'result-'+item.id} className="scroll-mt-36" key={item.id} onPointerEnter={()=>{if(mapOpen)setHighlight(item.id);}} onFocus={()=>{if(mapOpen)setHighlight(item.id);}}><HotelListingCard item={item} rate={rate} locale={locale} currency={currency} nights={nights} pinned={item.id===pinnedId} retry={()=>listing.retryRates(item.id)} compact={mapOpen} highlighted={highlight===item.id&&mapOpen} clubPanel={<HotelClubPanel locale={locale} hotel={item.name} stay={(context.get('checkin')||'')+' – '+(context.get('checkout')||'')}/>} notice={excluded?<div className="rounded-lg bg-[#f5f7f8] p-2 text-xs">{ux.pinnedExcluded} <button type="button" onClick={reset} className="font-semibold text-[#BF0D51] underline">{ux.clear}</button></div>:mapOpen&&!hasHotelCoordinates(item.latitude,item.longitude)?<p className="text-xs text-[#576b77]">{ux.missingLocation}</p>:undefined}/></div>)}
   {!listVisible.length&&!listing.loadingPage&&!listing.areaLoading&&!loadingRates&&!listing.pageError&&!listing.areaError&&<div className="rounded-lg border bg-white p-4"><p>{w[12]}{!mapOpen&&listing.nextOffset!==null?' '+ux.more+'.':''}</p><button type="button" onClick={reset} className="mt-2 min-h-11 font-semibold text-[#BF0D51] underline">{ux.clear}</button></div>}
   {(more||(!mapOpen&&listing.pageError))&&<div className={layout.moreArea}><button type="button" className={layout.moreButton} disabled={listing.loadingPage} onClick={listing.pageError?listing.loadMore:moreHotels}>{listing.loadingPage?<LoaderCircle size={19} className="motion-safe:animate-spin"/>:<Plus size={19}/>} {listing.pageError?ux.retry:hotelCatalogueWords[locale][6]}</button>{listing.pageError&&<p className="text-xs text-[#576b77]">{sw[3]}</p>}</div>}
  </section>
  {mapAvailable&&<div className={mapOpen?layout.mapPane:'hidden'}><HotelResultsMap key={viewKey} enabled={mapOpen} fullscreen={mapOpen} points={points} anchorPoints={initialAnchors} locale={locale} currency={currency} nights={nights} loadingCatalogue={listing.areaLoading||listing.loadingPage} catalogueError={listing.areaError} onRetryCatalogue={()=>void listing.loadArea(geographicArea)} loadingRates={loadingRates} context={mapContext} area={mapArea} pinnedId={pinnedId} highlightedId={highlight} onSelect={selectMapHotel} onAreaSearch={preserveArea} onViewport={setMapWindow}/></div>}
 </div>
 </div>
 {mapAvailable&&!mapOpen&&<button type="button" className={layout.mobileMapButton} onClick={()=>toggleMap(true)}><MapIcon size={17}/> {ux.map}</button>}
 </div>;
}


