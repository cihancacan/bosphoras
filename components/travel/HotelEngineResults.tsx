import { Suspense, type ReactNode } from 'react';
import { HotelOfferComparison } from './HotelOfferComparison';
import { boardLabel,paymentLabel,offerWords } from './hotelOfferWords';
import { RoomOverview, RoomCatalogue } from './HotelEngineRooms';
import { roomWords } from './hotelRoomWords';
import { hotelTermsWords } from './hotelTermsWords';
import { ratesLoadingWords } from './hotelRatesLoadingWords';
import { SearchMaskIndicator } from './SearchMaskIndicator';
import { HotelAdditionalInfo, detailWords } from './HotelEngineInfo';
import { hotelDetailFallback } from '@/lib/travel/hotelEngineHandoff';
import { HotelGallery, HotelPhoto } from './HotelEnginePhotos';
import { hotelDistanceKm } from '@/lib/travel/hotelEngineDistance';
import { hotelDistanceWords } from './hotelDistanceWords';
import { HotelResultFilters } from './HotelResultFilters';
import { HotelNavigationLink } from './HotelSearchProgress';
import { hotelCatalogueWords } from './hotelCatalogueWords';
import { hotelSelectionWords } from './hotelSelectionWords';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { Header } from '@/components/travel/TravelPages';
import { NuiteeBookingSupport } from '@/components/travel/NuiteeBookingSupport';
import { TravelMarketPhone } from '@/components/travel/TravelMarketIdentity';
import { HotelReservationSearch } from '@/components/travel/HotelReservationSearch';
import { bookingCollectionPath } from '@/lib/travel/collectionPresentation';
import { NUITEE_WHITE_LABEL_ORIGIN } from '@/lib/travel/nuiteeWhiteLabel';
import { hotelEnginePreviewEnabled } from '@/lib/travel/hotelEnginePreviewGuard';
import { hotelCurrencies } from '@/lib/travel/hotelEngineCurrencies';
import { parseStay,stayQuery,validHotelId } from '@/lib/travel/hotelEngineStay';
import { cataloguePage,hotelSearchPage,HOTEL_PAGE_SIZE,rates,roomCatalogue,roomFacts,type Hotel,type Offer } from '@/lib/travel/hotelEngineSupplier';
import type { TravelLocale } from '@/lib/travel/i18n';
type Params=Record<string,string|string[]|undefined>;
const copy:Record<TravelLocale,string[]> = {
 fr:['Hôtels disponibles','Voir les chambres','Retour aux résultats','Modifier la recherche','Tarifs du séjour','par nuit','Frais sur place','Conditions d’annulation','Sélectionner','Aucun tarif vérifié affichable pour cette recherche.','Nous rencontrons une difficulté temporaire.','Confirmez votre hôtel','Chambres et formules','Total connu','Tarif à vérifier avant finalisation','Nationalité du voyageur','Actualiser','Paiement et réservation assurés par Nuitée','Tarif API en Preview : parité et commission à confirmer.','Aucun hôtel trouvé.'],
 en:['Available hotels','View rooms','Back to results','Edit search','Stay rates','per night','Pay at property','Cancellation terms','Select','No verified rate available to display for this search.','We are experiencing a temporary issue.','Confirm your hotel','Rooms and offers','Known total','Rate to be confirmed at checkout','Guest nationality','Update','Payment and booking handled by Nuitée','Preview API rate: parity and commission not confirmed.','No hotels found.'],
 tr:['Müsait oteller','Odaları gör','Sonuçlara dön','Aramayı değiştir','Konaklama fiyatları','gecelik','Tesiste ödenecek','İptal koşulları','Seç','Bu arama için fiyat bulunamadı.','Geçici bir sorun oluştu.','Otelinizi doğrulayın','Odalar ve teklifler','Bilinen toplam','Ödeme öncesi fiyat doğrulanır','Misafir uyruğu','Güncelle','Ödeme ve rezervasyon Nuitée tarafından yapılır','Önizleme API fiyatı: fiyat eşitliği ve komisyon doğrulanmadı.','Otel bulunamadı.'],
 de:['Verfügbare Hotels','Zimmer ansehen','Zurück zu den Ergebnissen','Suche ändern','Aufenthaltspreise','pro Nacht','Vor Ort zu zahlen','Stornobedingungen','Auswählen','Keine Preise verfügbar.','Vorübergehende Störung.','Hotel bestätigen','Zimmer und Angebote','Bekannter Gesamtpreis','Preis vor Abschluss bestätigen','Nationalität des Gastes','Aktualisieren','Zahlung und Buchung durch Nuitée','Vorschau: Preisgleichheit und Provision nicht bestätigt.','Keine Hotels gefunden.'],
 es:['Hoteles disponibles','Ver habitaciones','Volver a resultados','Modificar búsqueda','Precios de estancia','por noche','Pago en el alojamiento','Condiciones de cancelación','Seleccionar','No hay tarifas disponibles.','Dificultad temporal.','Confirma tu hotel','Habitaciones y ofertas','Total conocido','Precio por confirmar','Nacionalidad del huésped','Actualizar','Pago y reserva gestionados por Nuitée','Vista previa: paridad y comisión por confirmar.','No se encontraron hoteles.'],
 it:['Hotel disponibili','Vedi camere','Torna ai risultati','Modifica ricerca','Tariffe del soggiorno','a notte','Pagamento in struttura','Condizioni di cancellazione','Seleziona','Nessuna tariffa disponibile.','Problema temporaneo.','Conferma il tuo hotel','Camere e offerte','Totale noto','Prezzo da confermare','Nazionalità ospite','Aggiorna','Pagamento e prenotazione gestiti da Nuitée','Anteprima: parità e commissione da confermare.','Nessun hotel trovato.'],
 pt:['Hotéis disponíveis','Ver quartos','Voltar aos resultados','Alterar pesquisa','Preços da estadia','por noite','Pagar no alojamento','Condições de cancelamento','Selecionar','Sem tarifas disponíveis.','Problema temporário.','Confirme seu hotel','Quartos e ofertas','Total conhecido','Preço a confirmar','Nacionalidade do hóspede','Atualizar','Pagamento e reserva por Nuitée','Prévia: paridade e comissão por confirmar.','Nenhum hotel encontrado.'],
 ru:['Доступные отели','Посмотреть номера','К результатам','Изменить поиск','Стоимость проживания','за ночь','Оплата в отеле','Условия отмены','Выбрать','Нет доступных тарифов.','Временная ошибка.','Подтвердите отель','Номера и предложения','Известная сумма','Цена требует подтверждения','Гражданство гостя','Обновить','Оплата и бронирование через Nuitée','Предпросмотр: паритет и комиссия не подтверждены.','Отели не найдены.'],
 ar:['الفنادق المتاحة','عرض الغرف','العودة إلى النتائج','تعديل البحث','أسعار الإقامة','لليلة','الدفع في الفندق','شروط الإلغاء','اختيار','لا توجد أسعار متاحة.','مشكلة مؤقتة.','أكد فندقك','الغرف والعروض','الإجمالي المعروف','السعر يحتاج إلى تأكيد','جنسية الضيف','تحديث','الدفع والحجز بواسطة Nuitée','معاينة: لم يتم تأكيد تطابق الأسعار والعمولة.','لم يتم العثور على فنادق.'],
 zh:['可用酒店','查看客房','返回结果','修改搜索','住宿价格','每晚','到店支付','取消条件','选择','暂无可用价格。','暂时出现问题。','确认酒店','客房与报价','已知总价','结算前确认价格','旅客国籍','更新','由 Nuitée 处理付款和预订','预览：价格一致性和佣金尚未确认。','未找到酒店。']
};
const primary='inline-flex min-h-11 items-center justify-center rounded-lg bg-[#BF0D51] px-5 py-3 text-sm font-semibold text-white hover:bg-[#9E0B43]';
type RateResult={offers:Map<string,Offer[]>;rateError:boolean};
async function RateBoundary({load,render}:{load:Promise<RateResult>;render:(value:RateResult)=>ReactNode}){return <>{render(await load)}</>;}
export async function HotelEngineResults({searchParams,hotelId}:{searchParams:Params;hotelId?:string}) {
 if(!hotelEnginePreviewEnabled())notFound();
 const q=new URLSearchParams();for(const [k,v] of Object.entries(searchParams))if(typeof v==='string')q.set(k,v);
 const originalId=q.get('selectedHotelId')||(!hotelId?q.get('hotelId'):'')||'';
 if(hotelId){if(!validHotelId(hotelId))notFound();q.set('hotelId',hotelId);}else if(validHotelId(originalId))q.set('hotelId',originalId);
 const parsedStay=parseStay(q);if(!parsedStay)notFound();const s=parsedStay;
 const l=copy[s.locale], w=detailWords[s.locale], terms=hotelTermsWords[s.locale], p=hotelCatalogueWords[s.locale], selection=hotelSelectionWords[s.locale], nights=(Date.parse(s.checkout)-Date.parse(s.checkin))/86400000;
 const market=headers().get('x-vercel-ip-country')||'FR';
 const nationality=/^[A-Z]{2}$/.test((q.get('nationality')||'').toUpperCase())?q.get('nationality')!.toUpperCase():/^[A-Z]{2}$/.test(market)?market:'FR';
 const rawPage=q.get('page')||'1';const page=/^[1-9][0-9]{0,3}$/.test(rawPage)?Math.min(2501,Number(rawPage)):1;
 let hotels:Hotel[]=[],error=false,hasMore=false,selectedId='',areaError=false;
 try{
  if(hotelId){const result=await cataloguePage(s);hotels=result.hotels;}
  else {const result=await hotelSearchPage(s,(page-1)*HOTEL_PAGE_SIZE);hotels=result.hotels;hasMore=result.hasMore;selectedId=result.selectedId;areaError=result.areaError;}
 }catch{error=true;}
 const pinnedId=validHotelId(originalId)?originalId:selectedId;
 const anchor=hotels.find(h=>h.id===selectedId);
 const distances=new Map(hotels.map(h=>[h.id,h.id===selectedId?null:hotelDistanceKm(anchor,h)]));
 const hasDistances=Array.from(distances.values()).some(d=>d!==null);
 const distanceFormat=new Intl.NumberFormat(s.locale,{maximumFractionDigits:1,style:'unit',unit:'kilometer'});
 const distanceWords=hotelDistanceWords[s.locale];
 const context=stayQuery(s);context.delete('hotelId');context.set('nationality',nationality);if(page>1)context.set('page',String(page));
 if(pinnedId)context.set('selectedHotelId',pinnedId);
 const listingContext=new URLSearchParams(context);if(pinnedId)listingContext.set('hotelId',pinnedId);
 const filterContext=new URLSearchParams(listingContext);filterContext.delete('page');filterContext.sort();
 const currencyNames=new Intl.DisplayNames([s.locale],{type:'currency'});
 const pageHref=(n:number)=>{const params=new URLSearchParams(listingContext);if(n>1)params.set('page',String(n));else params.delete('page');return '/travel/search?'+params.toString();};
 const detailHref=(id:string)=>'/travel/hotel/'+id+'?'+context.toString();
 const retryHref=hotelId?detailHref(hotelId):pageHref(page);
 const dateLabel=(d:string)=>new Intl.DateTimeFormat(s.locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
 const money=(a:number,c:string)=>{try{return new Intl.NumberFormat(s.locale,{style:'currency',currency:c}).format(a);}catch{return a.toFixed(2)+' '+c;}};
 // Start one supplier rate request without blocking catalogue rendering.
 const rateLoad:Promise<RateResult>=!error&&hotels.length?rates(s,hotels.map(h=>h.id),nationality,!!hotelId).then(offers=>({offers,rateError:false}),()=>({offers:new Map<string,Offer[]>(),rateError:true})):Promise.resolve({offers:new Map<string,Offer[]>(),rateError:false});
 const loadingLabel=ratesLoadingWords[s.locale];
 const loadingRate=<div role="status" className="flex items-center gap-2 text-sm text-[#576b77]"><SearchMaskIndicator/><span>{loadingLabel}</span></div>;
 const rateFailure=(failed:boolean)=>failed?<p className="mb-3 rounded-lg border bg-white p-4" role="alert">{l[10]} <HotelNavigationLink locale={s.locale} className="font-semibold text-[#BF0D51] underline" href={retryHref}>{w[5]}</HotelNavigationLink></p>:null;
 const ambiguous=!hotelId&&s.kind==='hotel'&&!selectedId;
 const image=(src:string|undefined,alt:string,cls:string)=><HotelPhoto src={src} alt={alt} className={cls}/>;
 const total=(o:Offer)=>o.amount+o.fees.filter(f=>f.currency===o.currency&&Number.isFinite(f.amount)).reduce((a,f)=>a+f.amount,0);
 const knownTotal=(o:Offer)=>o.fees.every(f=>f.currency===o.currency&&Number.isFinite(f.amount))?total(o):null;
 const refundable=(o:Offer)=>o.cancellation.length>0&&o.cancellation.every(c=>c.tag==='RFN');
 function price(o:Offer){const sum=knownTotal(o);return <div><p className="text-2xl font-bold tabular-nums">{money(sum??o.amount,o.currency)}</p><p className="text-xs text-[#576b77]">{sum!==null?l[13]:l[4]} · {money((sum??o.amount)/nights,o.currency)} {l[5]}</p>{sum===null&&<p className="mt-1 text-xs font-semibold text-[#576b77]">{terms[4]}</p>}{o.fees.map((f,i)=><p key={i} className="text-xs text-[#576b77]">{l[6]}: {Number.isFinite(f.amount)?money(f.amount,f.currency):'—'} {f.description}</p>)}{o.fees.length>0&&sum!==null&&<p className="mt-1 text-xs text-[#576b77]">{l[4]}: {money(o.amount,o.currency)}</p>}</div>;}
 function checkout(o:Offer){const u=new URL('/booking',NUITEE_WHITE_LABEL_ORIGIN);u.searchParams.set('offerId',o.id);u.searchParams.set('language',s!.locale);u.searchParams.set('currency',s!.currency);u.searchParams.set('clientReference','bosphoras_search');u.searchParams.set('nationality',nationality);return u.href;}
 const listItems=(offers:Map<string,Offer[]>,pending:boolean)=>hotels.map(h=>{const os=offers.get(h.id)||[];const o=[...os].sort((a,b)=>(knownTotal(a)??Infinity)-(knownTotal(b)??Infinity))[0];return {id:h.id,name:h.name,stars:h.stars,rating:h.rating,price:o?knownTotal(o):null,refundable:os.some(refundable),amenities:h.amenities,distance:distances.get(h.id)??null,node:<article key={h.id} className="grid min-w-0 gap-3 overflow-hidden rounded-xl border border-[#dce6e9] bg-white p-3 sm:grid-cols-[160px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_220px]">
 {image(h.photos[0],h.name,'aspect-[4/3] w-full rounded-lg object-cover')}
 <div className="min-w-0 break-words"><h2 className="text-xl font-bold">{h.name}</h2>{h.stars!==null&&<p className="text-[#a17d48]">{'★'.repeat(Math.max(0,Math.min(5,Math.floor(h.stars))))}</p>}<p className="mt-2 text-sm text-[#576b77]">{[h.address,h.city].filter(Boolean).join(' · ')}</p>{distances.get(h.id)!=null&&<p className="mt-1 text-xs font-medium text-[#465c68]">{distanceFormat.format(distances.get(h.id)!)} · {distanceWords[2]}</p>}{h.rating!==null&&<span className="mt-3 inline-block rounded bg-[#183341] px-2 py-1 text-sm font-bold text-white">{h.rating}</span>}{h.reviewCount!==null&&<span className="ms-2 text-xs text-[#576b77]">{h.reviewCount} {w[4]}</span>}<div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs text-[#576b77]">{h.amenities.slice(0,3).map(a=><span key={a}>{a}</span>)}</div></div>
 <div className="flex min-w-0 flex-col justify-end gap-3 border-t border-[#dce6e9] pt-3 sm:col-span-2 xl:col-span-1 xl:border-t-0 xl:border-s xl:ps-4 xl:pt-0">{pending?loadingRate:o?<>{price(o)}{o.boardCodes.length>0&&o.boardCodes.every(b=>b===o.boardCodes[0])&&<p className="text-xs text-[#465c68]">{boardLabel(s.locale,o.boardCodes[0],o.board[0])}</p>}</>:<p className="text-sm font-semibold text-[#465c68]">{p[2]}</p>}<HotelNavigationLink locale={s.locale} kind="hotel" className={primary} href={detailHref(h.id)}>{o?l[1]:p[3]}</HotelNavigationLink></div></article>};});
 function renderList(value:RateResult,pending=false){
  const items=listItems(value.offers,pending);
  if(pending){const pinned=items.find(i=>i.id===selectedId);return <div className="grid gap-4 lg:grid-cols-[250px_minmax(0,1fr)]"><aside aria-hidden="true" className="hidden self-start rounded-xl border bg-white p-4 lg:block"><div className="h-5 w-28 rounded bg-[#e3eaed]"/><div className="mt-5 space-y-4">{Array.from({length:5},(_,i)=><div key={i} className="h-10 rounded bg-[#eef2f3]"/>)}</div></aside><section className="min-w-0 space-y-3" aria-busy="true">{loadingRate}{pinned&&<section className="rounded-xl border-2 border-[#BF0D51] bg-[#fff4f7] p-2"><p className="px-2 pb-2 text-sm font-semibold text-[#9E0B43]">{selection[0]}</p>{pinned.node}</section>}{pinned&&items.length>1&&<h2 className="text-lg font-bold">{selection[1]}</h2>}{items.filter(i=>i.id!==selectedId).map(i=><div key={i.id}>{i.node}</div>)}</section></div>;}
  return <>{rateFailure(value.rateError)}<HotelResultFilters locale={s.locale} currency={s.currency} nights={nights} cacheKey={filterContext.toString()} pinnedId={selectedId} hasDistances={hasDistances} items={items}/></>;
 }
  return <div lang={s.locale} dir={s.locale==='ar'?'rtl':'ltr'} className="min-h-screen bg-[#f5f7f8] text-[#183341]"><Header locale={s.locale} slug=""/><main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
 <div className="rounded-xl border border-[#dce6e9] bg-white p-4">
 <div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="break-words text-xl font-bold">{hotelId?hotels[0]?.name||s.name:s.name||l[0]}</p><p className="text-sm text-[#576b77]">{dateLabel(s.checkin)} – {dateLabel(s.checkout)} · {nights} {w[6]} · {s.rooms.length} {w[8]} · {s.rooms.reduce((n,r)=>n+r.adults+r.children.length,0)} {w[7]}</p></div><TravelMarketPhone/></div>
 <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-[#BF0D51]">{l[3]}</summary><div className="mt-3"><HotelReservationSearch compact locale={s.locale} origin={NUITEE_WHITE_LABEL_ORIGIN} initialUrl={null} previewCurrency={s.currency} previewNationality={nationality} initial={(hotelId&&hotels[0])?{place:{place_id:s.placeId||hotels[0].id,hotelId:hotels[0].id,description:hotels[0].name,types:['lodging']},checkin:s.checkin,checkout:s.checkout,rooms:s.rooms}:pinnedId?{place:{place_id:s.placeId||pinnedId,hotelId:pinnedId,description:hotels.find(h=>h.id===pinnedId)?.name||s.name||pinnedId,types:['lodging']},checkin:s.checkin,checkout:s.checkout,rooms:s.rooms}:s.placeId?{place:{place_id:s.placeId,description:s.name,types:s.kind==='hotel'?['lodging']:[]},checkin:s.checkin,checkout:s.checkout,rooms:s.rooms}:undefined}/></div></details>
 <form className="mt-3 flex flex-wrap items-end gap-2" method="get" action={hotelId?'/travel/hotel/'+hotelId:'/travel/search'}>{Array.from((hotelId?context:listingContext).entries()).filter(([k])=>k!=='nationality'&&k!=='currency').map(([k,v])=><input key={k} type="hidden" name={k} value={v}/>)}<label className="text-xs">{l[15]}<input className="ml-2 w-16 rounded border p-1 uppercase" name="nationality" defaultValue={nationality} pattern="[A-Za-z]{2}" maxLength={2}/></label><select aria-label="Currency" name="currency" defaultValue={s.currency} className="max-w-full rounded border p-1 text-sm">{hotelCurrencies.map(c=><option value={c} key={c}>{c} · {currencyNames.of(c)||c}</option>)}</select><button className="rounded border px-3 py-1 text-sm">{l[16]}</button></form>
 </div><p className="my-3 text-xs text-[#576b77]">Preview · {l[18]}</p>
 {hotelId&&((s.placeId||pinnedId)?<HotelNavigationLink locale={s.locale} href={pageHref(page)} className="mb-3 inline-block text-sm font-semibold text-[#BF0D51]">{l[2]}</HotelNavigationLink>:<a href={bookingCollectionPath(s.locale)} className="mb-3 inline-block text-sm font-semibold text-[#BF0D51]">{l[3]}</a>)}
 {error&&<p className="rounded-lg border bg-white p-5" role="alert">{l[10]} <a href={bookingCollectionPath(s.locale)} className="underline">{l[3]}</a></p>}
 {!error&&!hotels.length&&<p className="rounded-lg border bg-white p-5">{l[19]}</p>}
 
 {!hotelId&&!error&&<div className="my-4"><h1 className="text-2xl font-bold">{ambiguous?selection[3]:p[0]}</h1><p className="mt-1 text-sm text-[#576b77]">{p[1]}</p>{areaError&&<p role="status" className="mt-2 text-sm">{selection[2]} <HotelNavigationLink locale={s.locale} href={retryHref} className="underline text-[#BF0D51]">{w[5]}</HotelNavigationLink></p>}</div>}
 {!hotelId&&hotels.length>0&&<Suspense fallback={renderList({offers:new Map(),rateError:false},true)}><RateBoundary load={rateLoad} render={value=>renderList(value)}/></Suspense>}
 {!hotelId&&!error&&(hasMore||page>1)&&<nav aria-label={p[4]} className="my-6 flex flex-wrap items-center justify-center gap-3">{page>1&&<HotelNavigationLink locale={s.locale} href={pageHref(page-1)} className="rounded-lg border border-[#dce6e9] bg-white px-4 py-3 text-sm font-semibold">{p[5]}</HotelNavigationLink>}<span className="text-sm font-semibold" aria-current="page">{p[4]} {page}</span>{hasMore&&<HotelNavigationLink locale={s.locale} href={pageHref(page+1)} className={primary}>{p[6]}</HotelNavigationLink>}</nav>}
 {hotelId&&hotels.map(h=>{const fallback=hotelDetailFallback(s,h.id,nationality), catalogRooms=roomCatalogue(h), rw=roomWords[s.locale];return <article key={h.id}><div className="my-4 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h1 className="break-words text-3xl font-bold">{h.name}</h1>{h.stars!==null&&<span className="text-[#a17d48]">{'★'.repeat(Math.max(0,Math.min(5,Math.floor(h.stars))))}</span>}{h.rating!==null&&<span className="ms-2 rounded bg-[#183341] px-2 py-1 text-sm font-bold text-white">{h.rating}</span>}{h.reviewCount!==null&&<span className="ms-2 text-xs text-[#576b77]">{h.reviewCount} {w[4]}</span>}<p className="mt-2 break-words text-sm text-[#576b77]">{h.address}</p></div><a href="#rooms" className={primary}>{catalogRooms.length?rw[5]:rw[7]}</a></div><HotelGallery photos={h.photos} name={h.name} locale={s.locale}/>
 <h2 id="rooms" className="mb-3 mt-6 scroll-mt-24 text-2xl font-bold">{l[12]}</h2>
 <Suspense fallback={<div className="rounded-lg border bg-white p-4">{loadingRate}</div>}><RateBoundary load={rateLoad} render={({offers,rateError})=>{const os=offers.get(h.id)||[];const groups=new Map<string,Offer[]>();for(const o of os){const k=o.mappedIds.length===o.roomNames.length&&o.mappedIds.every(Boolean)?JSON.stringify(o.mappedIds):o.id;const g=groups.get(k)||[];g.push(o);groups.set(k,g);}return <>{rateFailure(rateError)} {!os.length&&<div className="rounded-lg border border-[#dce6e9] bg-white p-4"><p className="text-sm">{w[1]}</p>{fallback&&<a className={primary+' mt-3'} href={fallback} rel="sponsored noreferrer">{w[0]}</a>}</div>}
 <div className="space-y-4">{Array.from(groups.entries()).map(([key,group])=>{const first=group[0];return <section key={key} className="overflow-hidden rounded-xl border border-[#dce6e9] bg-white"><div className="grid gap-3 border-b border-[#dce6e9] bg-[#f9fafb] p-4">{first.roomNames.map((n,i)=><RoomOverview key={i} room={roomFacts(h,first.mappedIds[i])} name={n} locale={s.locale}/>)}</div>
 <HotelOfferComparison locale={s.locale} choices={[...group].sort((a,b)=>(knownTotal(a)??Infinity)-(knownTotal(b)??Infinity)).map((o,index)=>({key:String(index),boards:o.boardCodes,payments:o.paymentTypes,refundable:refundable(o),node:<div className="grid min-w-0 gap-3 p-4 md:grid-cols-[minmax(0,1fr)_240px]"><div className="min-w-0 space-y-2">{o.roomNames.map((n,i)=><div key={i}>{o.roomNames.length>1&&<p className="text-sm font-semibold">{n}</p>}<p className="break-words text-sm font-semibold">{boardLabel(s.locale,o.boardCodes[i],o.board[i])}</p><details className="mt-2 text-xs"><summary className="cursor-pointer">{l[7]} · {o.cancellation[i].tag==='RFN'?terms[0]:o.cancellation[i].tag==='NRFN'?terms[1]:terms[2]}</summary>{o.cancellation[i].policies.length===0&&<p className="mt-1">{terms[2]}</p>}{o.cancellation[i].policies.map((policy,j)=><p className="mt-1 break-words" key={j}>{terms[3]} {typeof policy.cancelTime==='string'?policy.cancelTime:'—'} {typeof policy.timezone==='string'?policy.timezone:''} · {typeof policy.amount==='number'&&Number.isFinite(policy.amount)?policy.type==='percentage'||policy.type==='percent'?policy.amount+'%':policy.type==='amount'&&typeof policy.currency==='string'?money(policy.amount,policy.currency):terms[2]:terms[2]}</p>)}</details></div>)}</div><div className="flex min-w-0 flex-col justify-end gap-2 md:border-s md:ps-4">{price(o)}<div className="text-xs text-[#465c68]"><p className="font-semibold">{offerWords[s.locale][1]}</p><p>{o.paymentTypes.length?o.paymentTypes.map(p=>paymentLabel(s.locale,p)).join(' · '):offerWords[s.locale][8]}</p></div>{process.env.HOTEL_ENGINE_CHECKOUT_VERIFIED==='true'?<a href={checkout(o)} className={primary} rel="sponsored noreferrer">{l[8]}</a>:<div className="rounded-lg bg-[#f5f7f8] p-3 text-sm text-[#576b77]">{l[14]}{fallback&&<a className={primary+' mt-2 w-full'} href={fallback} rel="sponsored noreferrer">{w[0]}</a>}</div>}<p className="text-xs">{l[17]}</p></div></div>}))}/></section>;})}</div>
 {!os.length&&<RoomCatalogue rooms={catalogRooms} locale={s.locale}/>}
</>;}}/></Suspense>
 <HotelAdditionalInfo hotel={h} locale={s.locale}/></article>;})}
 <div className="mt-8"><NuiteeBookingSupport locale={s.locale}/></div></main></div>;
}
