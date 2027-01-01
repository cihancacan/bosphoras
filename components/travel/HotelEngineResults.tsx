import {StayLead} from './HotelOfferComparison';
import {readRoomCriteria} from '@/lib/travel/hotelEngineRoomOffers';
import detailLayout from './HotelDetailLayout.module.css';
import {HotelDetailNav} from './HotelDetailNav';
import {hotelPhotoWords} from './hotelPhotoWords';
import { clubUiFixtureEnabled,internalClubPreviewTarget } from '@/lib/travel/clubPriceDisplay';
import { HotelClubPanel } from './HotelClubPanel';
import { HotelPriceBlock } from './HotelPriceBlock';
import { Suspense, type ReactNode } from 'react';
import { hotelReferencePriceWords } from './hotelReferencePriceWords';
import { hotelRoomBrowseWords } from './hotelRoomBrowseWords';
import { HotelOfferComparison } from './HotelOfferComparison';
import { boardLabel,offerWords } from './hotelOfferWords';
import { hotelMobileWords } from './hotelMobileWords';
import { RoomOverview, RoomCatalogue } from './HotelEngineRooms';
import { roomWords } from './hotelRoomWords';
import { hotelTermsWords } from './hotelTermsWords';
import { ratesLoadingWords } from './hotelRatesLoadingWords';
import { SearchMaskIndicator } from './SearchMaskIndicator';
import { hotelLocationWords } from './hotelLocationWords';
import { HotelAdditionalInfo, detailWords } from './HotelEngineInfo';
import { hotelDetailFallback,hotelOfferCheckout } from '@/lib/travel/hotelEngineHandoff';
import { HotelPreviewDiagnostics } from './HotelPreviewDiagnostics';
import { HotelGallery, HotelPhoto } from './HotelEnginePhotos';
import { listingHotel,nextCatalogueOffset } from '@/lib/travel/hotelEngineListing';
import { AmenityIcon,HotelStars,HotelRating,BoardIcon } from './HotelVisuals';
import { MapPin,Utensils,ShieldCheck,ChevronLeft,CheckCircle2 } from 'lucide-react';
import { hotelDistanceKm } from '@/lib/travel/hotelEngineDistance';
import { hotelDistanceWords } from './hotelDistanceWords';
import { HotelResultsMap } from './HotelResultsMap';
import { hotelMapWords } from './hotelMapWords';
import resultLayout from './HotelResultLayout.module.css';
import { HotelResultFilters } from './HotelResultFilters';
import { HotelNavigationLink } from './HotelSearchProgress';
import { hotelCatalogueWords } from './hotelCatalogueWords';
import { hotelSelectionWords } from './hotelSelectionWords';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { HotelEngineHeader } from './HotelEngineHeader';
import { HotelHandoffButton } from './HotelHandoffButton';
import { hotelUxWords } from './hotelUxWords';
import { hotelFilterKey } from '@/lib/travel/hotelEngineView';
import { hasHotelCoordinates } from '@/lib/travel/hotelEngineMap';
import { NuiteeBookingSupport } from '@/components/travel/NuiteeBookingSupport';
import { HotelReservationSearch } from '@/components/travel/HotelReservationSearch';
import { bookingCollectionPath } from '@/lib/travel/collectionPresentation';
import { NUITEE_WHITE_LABEL_ORIGIN } from '@/lib/travel/nuiteeWhiteLabel';
import { hotelEnginePreviewEnabled } from '@/lib/travel/hotelEnginePreviewGuard';
import { hotelCurrencies } from '@/lib/travel/hotelEngineCurrencies';
import { parseStay,stayQuery,validHotelId } from '@/lib/travel/hotelEngineStay';
import { cataloguePage,hotelSearchPage,HOTEL_PAGE_SIZE,rates,roomCatalogue,roomFacts,type Hotel,type Offer } from '@/lib/travel/hotelEngineSupplier';
import type { TravelLocale } from '@/lib/travel/i18n';
const simulationWords:Record<TravelLocale,string>={fr:'Mode test · Accès gratuit au tarif public. Club −10 % sur les offres éligibles, après vérification de l’adhésion et du tarif.',en:'Test mode · Free access at public rates. Club −10% on eligible offers after member and price checks.',tr:'Test · Ücretsiz erişim. Üyelik ve fiyat doğrulamasıyla uygun tekliflerde Club %10 indirim.',de:'Test · Kostenloser Zugang. Club −10 % auf geeignete Angebote nach Prüfung.',es:'Prueba · Acceso gratuito. Club −10 % en ofertas elegibles previa verificación.',it:'Test · Accesso gratuito. Club −10% sulle offerte idonee dopo verifica.',pt:'Teste · Acesso gratuito. Club −10% nas ofertas elegíveis após verificação.',ru:'Тест · Бесплатный доступ. Club −10% на подходящие предложения после проверки.',ar:'اختبار · دخول مجاني وخصم النادي ١٠٪ على العروض المؤهلة بعد التحقق.',zh:'测试 · 免费访问。符合条件的优惠在验证后可享会员九折。'};
type Params=Record<string,string|string[]|undefined>;
const copy:Record<TravelLocale,string[]> = {
 fr:['Hôtels disponibles','Voir les chambres','Retour aux résultats','Modifier la recherche','Tarifs du séjour','par nuit','Frais sur place','Conditions d’annulation','Sélectionner','Aucun tarif vérifié affichable pour cette recherche.','Nous rencontrons une difficulté temporaire.','Confirmez votre hôtel','Chambres et formules','Total connu','Tarif à vérifier avant finalisation','Nationalité du voyageur','Actualiser','','','Aucun hôtel trouvé.'],
 en:['Available hotels','View rooms','Back to results','Edit search','Stay rates','per night','Pay at property','Cancellation terms','Select','No verified rate available to display for this search.','We are experiencing a temporary issue.','Confirm your hotel','Rooms and offers','Known total','Rate to be confirmed at checkout','Guest nationality','Update','','','No hotels found.'],
 tr:['Müsait oteller','Odaları gör','Sonuçlara dön','Aramayı değiştir','Konaklama fiyatları','gecelik','Tesiste ödenecek','İptal koşulları','Seç','Bu arama için fiyat bulunamadı.','Geçici bir sorun oluştu.','Otelinizi doğrulayın','Odalar ve teklifler','Bilinen toplam','Ödeme öncesi fiyat doğrulanır','Misafir uyruğu','Güncelle','','','Otel bulunamadı.'],
 de:['Verfügbare Hotels','Zimmer ansehen','Zurück zu den Ergebnissen','Suche ändern','Aufenthaltspreise','pro Nacht','Vor Ort zu zahlen','Stornobedingungen','Auswählen','Keine Preise verfügbar.','Vorübergehende Störung.','Hotel bestätigen','Zimmer und Angebote','Bekannter Gesamtpreis','Preis vor Abschluss bestätigen','Nationalität des Gastes','Aktualisieren','','','Keine Hotels gefunden.'],
 es:['Hoteles disponibles','Ver habitaciones','Volver a resultados','Modificar búsqueda','Precios de estancia','por noche','Pago en el alojamiento','Condiciones de cancelación','Seleccionar','No hay tarifas disponibles.','Dificultad temporal.','Confirma tu hotel','Habitaciones y ofertas','Total conocido','Precio por confirmar','Nacionalidad del huésped','Actualizar','','','No se encontraron hoteles.'],
 it:['Hotel disponibili','Vedi camere','Torna ai risultati','Modifica ricerca','Tariffe del soggiorno','a notte','Pagamento in struttura','Condizioni di cancellazione','Seleziona','Nessuna tariffa disponibile.','Problema temporaneo.','Conferma il tuo hotel','Camere e offerte','Totale noto','Prezzo da confermare','Nazionalità ospite','Aggiorna','','','Nessun hotel trovato.'],
 pt:['Hotéis disponíveis','Ver quartos','Voltar aos resultados','Alterar pesquisa','Preços da estadia','por noite','Pagar no alojamento','Condições de cancelamento','Selecionar','Sem tarifas disponíveis.','Problema temporário.','Confirme seu hotel','Quartos e ofertas','Total conhecido','Preço a confirmar','Nacionalidade do hóspede','Atualizar','','','Nenhum hotel encontrado.'],
 ru:['Доступные отели','Посмотреть номера','К результатам','Изменить поиск','Стоимость проживания','за ночь','Оплата в отеле','Условия отмены','Выбрать','Нет доступных тарифов.','Временная ошибка.','Подтвердите отель','Номера и предложения','Известная сумма','Цена требует подтверждения','Гражданство гостя','Обновить','','','Отели не найдены.'],
 ar:['الفنادق المتاحة','عرض الغرف','العودة إلى النتائج','تعديل البحث','أسعار الإقامة','لليلة','الدفع في الفندق','شروط الإلغاء','اختيار','لا توجد أسعار متاحة.','مشكلة مؤقتة.','أكد فندقك','الغرف والعروض','الإجمالي المعروف','السعر يحتاج إلى تأكيد','جنسية الضيف','تحديث','','','لم يتم العثور على فنادق.'],
 zh:['可用酒店','查看客房','返回结果','修改搜索','住宿价格','每晚','到店支付','取消条件','选择','暂无可用价格。','暂时出现问题。','确认酒店','客房与报价','已知总价','结算前确认价格','旅客国籍','更新','','','未找到酒店。']
};
const primary='inline-flex min-h-11 min-w-0 max-w-full items-center justify-center rounded-xl bg-[#BF0D51] px-4 py-3 shadow-sm transition hover:shadow-md active:scale-[.99] text-center text-sm font-semibold text-white [overflow-wrap:anywhere] hover:bg-[#9E0B43]';
type RateResult={offers:Map<string,Offer[]>;rateError:boolean};
async function RateBoundary({load,render}:{load:Promise<RateResult>;render:(value:RateResult)=>ReactNode}){return <>{render(await load)}</>;}
export async function HotelEngineResults({searchParams,hotelId}:{searchParams:Params;hotelId?:string}) {
 if(!hotelEnginePreviewEnabled())notFound();
 const q=new URLSearchParams();for(const [k,v] of Object.entries(searchParams))if(typeof v==='string')q.set(k,v);
 const clubPreview=clubUiFixtureEnabled(process.env)&&!!process.env.NUITEE_API_KEY?.trim().startsWith('sand_');
 const originalId=q.get('selectedHotelId')||(!hotelId?q.get('hotelId'):'')||'';
 if(hotelId){if(!validHotelId(hotelId))notFound();q.set('hotelId',hotelId);}else if(validHotelId(originalId))q.set('hotelId',originalId);
 const parsedStay=parseStay(q);if(!parsedStay)notFound();const s=parsedStay;
 const ux=hotelUxWords(s.locale),l=copy[s.locale], w=detailWords[s.locale], terms=hotelTermsWords[s.locale], p=hotelCatalogueWords[s.locale], selection=hotelSelectionWords[s.locale], nights=(Date.parse(s.checkout)-Date.parse(s.checkin))/86400000;
 const initialCriteria=readRoomCriteria(q);
 const roomCount=s.rooms.length,people=s.rooms.reduce((n,r)=>n+r.adults+r.children.length,0);
 const market=headers().get('x-vercel-ip-country')||'FR';
 const nationality=/^[A-Z]{2}$/.test((q.get('nationality')||'').toUpperCase())?q.get('nationality')!.toUpperCase():/^[A-Z]{2}$/.test(market)?market:'FR';
 const rawPage=q.get('page')||'1';const page=/^[1-9][0-9]{0,3}$/.test(rawPage)?Number(rawPage):1;
 let hotels:Hotel[]=[],error=false,selectedId='',areaError=false,nextOffset:number|null=null;
 try{
  if(hotelId){const result=await cataloguePage(s);hotels=result.hotels;}
  else {const result=await hotelSearchPage(s,0);hotels=result.hotels;nextOffset=nextCatalogueOffset(0,result.received,result.hasMore);selectedId=result.selectedId;areaError=result.areaError;}
 }catch{error=true;}
 const pinnedId=validHotelId(originalId)?originalId:selectedId||(!s.placeId&&!s.mapArea&&hotelId&&hotels[0]?.id===hotelId?hotelId:'');
 const anchor=hotels.find(h=>h.id===selectedId);
 const distances=new Map(hotels.map(h=>[h.id,h.id===selectedId?null:hotelDistanceKm(anchor,h)]));
 const hasDistances=Array.from(distances.values()).some(d=>d!==null);
 const distanceFormat=new Intl.NumberFormat(s.locale,{maximumFractionDigits:1,style:'unit',unit:'kilometer'});
 const distanceWords=hotelDistanceWords[s.locale],mobile=hotelMobileWords[s.locale];
 const context=stayQuery(s);context.delete('hotelId');if(clubPreview)context.set('clubPreview','1');if(q.get('diagnostics')==='1')context.set('diagnostics','1');context.set('nationality',nationality);if(hotelId&&page>1)context.set('page',String(page));
 if(pinnedId)context.set('selectedHotelId',pinnedId);
 const listingContext=new URLSearchParams(context);if(pinnedId)listingContext.set('hotelId',pinnedId);
 const filterContext=hotelFilterKey(listingContext.toString());
 const currencyNames=new Intl.DisplayNames([s.locale],{type:'currency'});
 const pageHref=(n:number)=>{const params=new URLSearchParams(listingContext);if(n>1)params.set('page',String(n));else params.delete('page');return '/travel/search?'+params.toString();};
 const returnHref=hotelId?pageHref(page)+'&returnHotel='+encodeURIComponent(hotelId):pageHref(page);
 const returnHotel=q.get('returnHotel')||'';
 const detailHref=(id:string)=>'/travel/hotel/'+id+'?'+context.toString();
 const retryHref=hotelId?detailHref(hotelId):pageHref(page);
 const nearbyHref=(h:Hotel)=>{const params=stayQuery({...s,mapArea:undefined,hotelId:h.id,placeId:'',kind:'hotel',name:h.name});params.set('nationality',nationality);if(q.get('diagnostics')==='1')params.set('diagnostics','1');params.set('mapView','1');if(clubPreview)params.set('clubPreview','1');return '/travel/search?'+params.toString();};
 const dateLabel=(d:string)=>new Intl.DateTimeFormat(s.locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
 const money=(a:number,c:string)=>{try{return new Intl.NumberFormat(s.locale,{style:'currency',currency:c}).format(a);}catch{return a.toFixed(2)+' '+c;}};
 // Start one supplier rate request without blocking catalogue rendering.
 const rateLoad:Promise<RateResult>=!!hotelId&&!error&&hotels.length?rates(s,hotels.map(h=>h.id),nationality,!!hotelId).then(offers=>({offers,rateError:false}),()=>({offers:new Map<string,Offer[]>(),rateError:true})):Promise.resolve({offers:new Map<string,Offer[]>(),rateError:false});
 const loadingLabel=ratesLoadingWords[s.locale];
 const loadingRate=<div role="status" className="flex items-center gap-2 text-sm text-[#576b77]"><SearchMaskIndicator/><span>{loadingLabel}</span></div>;
 const rateFailure=(failed:boolean)=>failed?<p className="mb-3 rounded-lg border bg-white p-4" role="alert">{l[10]} <HotelNavigationLink locale={s.locale} className="font-semibold text-[#BF0D51] underline" href={retryHref}>{w[5]}</HotelNavigationLink></p>:null;
 const ambiguous=!hotelId&&s.kind==='hotel'&&!selectedId;
 const image=(src:string|undefined,alt:string,cls:string,index:number)=><HotelPhoto key={src||'missing'} src={src} alt={alt} locale={s.locale} className={cls} eager={index<2} priority={index===0}/>;
 const total=(o:Offer)=>o.amount+o.fees.filter(f=>f.currency===o.currency&&Number.isFinite(f.amount)).reduce((a,f)=>a+f.amount,0);
 const reference=hotelReferencePriceWords[s.locale];
 const knownTotal=(o:Offer)=>!o.referenceOnly&&o.feesKnown&&o.fees.every(f=>f.currency===o.currency&&Number.isFinite(f.amount)&&f.amount>=0)?total(o):null;
 const comparisonPrice=(o:Offer)=>o.referenceOnly?o.amount:knownTotal(o);
 const clubDisplay=(o:Offer)=>!o.clubProof||o.referenceOnly||knownTotal(o)===null?null:clubPreview?internalClubPreviewTarget(process.env,true,knownTotal(o)??o.amount,o.currency):null;
 const refundable=(o:Offer)=>!o.referenceOnly&&o.cancellation.length>0&&o.cancellation.every(c=>c.tag==='RFN');
 const option=(o:Offer,index:number)=>({key:String(index),direct:knownTotal(o)!==null&&!!hotelOfferCheckout(s,o),boards:o.referenceOnly?[]:o.boardCodes,payments:o.paymentTypes,refundable:refundable(o),price:comparisonPrice(o),complete:knownTotal(o)!==null,clubAmount:clubDisplay(o),publicIndicative:knownTotal(o)===null,plan:!o.referenceOnly&&o.boardCodes.length&&o.boardCodes.every(b=>b&&b===o.boardCodes[0])?boardLabel(s.locale,o.boardCodes[0],o.board[0]):undefined});
 function penalty(policy:Record<string,any>){
  const raw=typeof policy.cancelTime==='string'?policy.cancelTime:'—',zone=typeof policy.timezone==='string'?policy.timezone:'';
  const iso=raw.replace(' ','T');
  const d=new Date(/(Z|[+-]\d\d:\d\d)$/.test(iso)?iso:iso+'Z');
  const when=/^(GMT|UTC)$/.test(zone)&&Number.isFinite(d.valueOf())?new Intl.DateTimeFormat(s.locale,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}).format(d):raw;
  const cost=Number.isFinite(policy.amount)?['percentage','percent'].includes(policy.type)?policy.amount+'%':policy.type==='amount'&&/^[A-Z]{3}$/.test(policy.currency)?money(policy.amount,policy.currency):terms[2]:terms[2];
  return [terms[3],when,zone,'·',cost].filter(Boolean).join(' ');
 }
 function price(o:Offer){if(o.referenceOnly)return <div data-hotel-reference-price className="min-w-0 [overflow-wrap:anywhere]"><HotelPriceBlock locale={s.locale} currency={o.currency} publicAmount={o.amount} publicLabel={reference[0]} clubPending={clubPreview} nights={nights}/></div>;const sum=knownTotal(o);return <div className="min-w-0 [overflow-wrap:anywhere]"><HotelPriceBlock locale={s.locale} currency={o.currency} publicAmount={sum??o.amount} clubAmount={clubDisplay(o)} clubPending={clubPreview} indicative={true} showSavings nights={nights}/><p className="text-xs text-[#576b77]">{sum!==null?ux.total:ux.partial}</p>{sum===null&&<p className="mt-1 text-xs font-semibold text-[#576b77]">{terms[4]}</p>}{o.fees.map((f,i)=><p key={i} className="text-xs text-[#576b77]">{l[6]}: {Number.isFinite(f.amount)?money(f.amount,f.currency):'—'} {f.description}</p>)}{o.fees.length>0&&sum!==null&&<p className="mt-1 text-xs text-[#576b77]">{l[4]}: {money(o.amount,o.currency)}</p>}</div>;}

  return <div lang={s.locale} dir={s.locale==='ar'?'rtl':'ltr'} data-hotel-engine-shell className="min-h-screen bg-[#f5f7f8] text-[#183341] pb-24 lg:pb-0"><HotelEngineHeader locale={s.locale} context={(hotelId?context:listingContext).toString()} hotelId={hotelId} currency={s.currency}/><main className="mx-auto min-w-0 max-w-7xl px-3 py-4 sm:px-6 sm:py-5">
 {clubPreview&&<p role="status" className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-[#795515]">{simulationWords[s.locale]}</p>}
 <div data-hotel-stay-summary className="sticky top-[66px] md:top-[74px] z-20 [&:has(details[open])]:static rounded-xl border border-[#dce6e9] bg-white p-3 shadow-sm sm:p-4">
 <details id="hotel-edit-search" className="scroll-mt-28" open={error||!hotels.length||undefined}><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3"><span className="min-w-0"><span className="block break-words text-base font-bold sm:text-xl">{hotelId?hotels[0]?.name||s.name:s.name||l[0]}</span><span className="block text-xs font-medium text-[#576b77] sm:text-sm">{dateLabel(s.checkin)} – {dateLabel(s.checkout)} · {nights} {s.locale==='fr'&&nights===1?'nuit':w[6]} · {roomCount} {s.locale==='fr'&&roomCount===1?'chambre':w[8]} · {people} {s.locale==='fr'&&people===1?'voyageur':w[7]} · {s.currency}</span></span><span className="max-w-[38%] shrink-0 text-sm font-semibold text-[#BF0D51] [overflow-wrap:anywhere]">{l[3]}</span></summary><div className="mt-3"><HotelReservationSearch compact previewClubSimulation={clubPreview} locale={s.locale} origin={NUITEE_WHITE_LABEL_ORIGIN} initialUrl={null} previewCurrency={s.currency} previewNationality={nationality} previewDetailId={hotelId||''} previewDetailContext={context.toString()} previewAreaContext={!hotelId&&s.mapArea?listingContext.toString():''} previewAreaLabel={hotelMapWords[s.locale][3]} initial={(hotelId&&hotels[0])?{place:{place_id:hotels[0].id,hotelId:hotels[0].id,description:hotels[0].name,types:['lodging']},checkin:s.checkin,checkout:s.checkout,rooms:s.rooms}:pinnedId?{place:{place_id:s.placeId||pinnedId,hotelId:pinnedId,description:hotels.find(h=>h.id===pinnedId)?.name||s.name||pinnedId,types:['lodging']},checkin:s.checkin,checkout:s.checkout,rooms:s.rooms}:s.placeId?{place:{place_id:s.placeId,description:s.name,types:s.kind==='hotel'?['lodging']:[]},checkin:s.checkin,checkout:s.checkout,rooms:s.rooms}:s.mapArea?{checkin:s.checkin,checkout:s.checkout,rooms:s.rooms}:undefined}/></div>
 <details id="hotel-settings"><summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-[#465c68]">{ux.currency} · {s.currency}</summary><form className="mt-2 flex flex-wrap items-end gap-2" method="get" action={hotelId?'/travel/hotel/'+hotelId:'/travel/search'}>{Array.from((hotelId?context:listingContext).entries()).filter(([k])=>k!=='nationality'&&k!=='currency').map(([k,v])=><input key={k} type="hidden" name={k} value={v}/>)}<label className="text-xs">{l[15]}<input className="ms-2 min-h-11 w-16 rounded-lg border p-2 uppercase" name="nationality" defaultValue={nationality} pattern="[A-Za-z]{2}" maxLength={2}/></label><select aria-label={ux.currency} name="currency" defaultValue={s.currency} className="min-h-11 max-w-full rounded-lg border px-2 text-sm">{hotelCurrencies.map(c=><option value={c} key={c}>{c} · {currencyNames.of(c)||c}</option>)}</select><button className="min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold">{l[16]}</button></form></details></details>
 </div>
 {hotelId&&((s.placeId||pinnedId||s.mapArea)?<HotelNavigationLink locale={s.locale} href={returnHref} className="my-2 inline-flex min-h-11 items-center text-sm font-semibold text-[#BF0D51]">{l[2]}</HotelNavigationLink>:<a href={bookingCollectionPath(s.locale)} className="my-2 inline-flex min-h-11 items-center text-sm font-semibold text-[#BF0D51]">{l[3]}</a>)}
 {error&&<div className="rounded-lg border bg-white p-5" role="alert"><p>{l[10]}</p><div className="mt-3 flex flex-wrap gap-3"><HotelNavigationLink locale={s.locale} href={retryHref} className={primary}>{w[5]}</HotelNavigationLink><a href="#hotel-edit-search" className="inline-flex min-h-11 items-center font-semibold text-[#BF0D51] underline">{l[3]}</a></div></div>}
 {!error&&!hotels.length&&<div className="rounded-lg border bg-white p-5"><p>{l[19]}</p><a href="#hotel-edit-search" className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#BF0D51] underline">{l[3]}</a></div>}

 {!hotelId&&!error&&<div className="my-4"><h1 className="text-2xl font-bold">{ambiguous?selection[3]:p[0]}</h1>{areaError&&<p role="status" className="mt-2 text-sm">{selection[2]} <HotelNavigationLink locale={s.locale} href={retryHref} className="underline text-[#BF0D51]">{w[5]}</HotelNavigationLink></p>}</div>}
 {!hotelId&&!hotels.length&&s.mapArea&&<div className="my-4"><HotelResultsMap points={[]} locale={s.locale} currency={s.currency} context={listingContext.toString()} area={s.mapArea}/></div>}
 {!hotelId&&hotels.length>0&&<HotelResultFilters key={filterContext} locale={s.locale} currency={s.currency} nights={nights} cacheKey={filterContext} pinnedId={selectedId} hasDistances={hasDistances} returnHotel={validHotelId(returnHotel)?returnHotel:''} initialHotels={hotels.map(listingHotel)} initialNextOffset={nextOffset} mapContext={listingContext.toString()} mapArea={s.mapArea} initialMapOpen={q.get('mapView')==='1'} showClubFilter={clubPreview}/>}
 {hotelId&&hotels.map(h=>{const fallback=hotelDetailFallback(s,h.id,nationality), catalogRooms=roomCatalogue(h), rw=roomWords[s.locale];return <article key={h.id} className={detailLayout.detailArticle}>{catalogRooms.some(r=>r.photos[0]?.startsWith("https://static.cupid.travel/"))&&<link rel="preconnect" href="https://static.cupid.travel"/>}<div className="my-4 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h1 className="break-words text-2xl font-bold sm:text-3xl">{h.name}</h1><div className="mt-2 flex flex-wrap items-center gap-3"><HotelStars stars={h.stars} locale={s.locale}/><HotelRating rating={h.rating} count={h.reviewCount} locale={s.locale}/></div><p className="mt-2 flex items-start gap-2 break-words text-sm text-[#576b77]"><MapPin size={16} className="mt-0.5 shrink-0"/>{h.address}</p></div></div><div className={detailLayout.detailIntro}><div id="hotel-gallery" className="min-w-0 scroll-mt-28"><HotelGallery photos={h.photos} name={h.name} locale={s.locale}/></div>
 <aside className={detailLayout.stayCard}><p className="text-xs font-medium text-[#576b77]">{ux.stay} · {nights} {s.locale==='fr'&&nights===1?'nuit':w[6]}</p><Suspense fallback={<p role="status" className="mt-1 text-sm text-[#576b77]">{loadingLabel}</p>}><RateBoundary load={rateLoad} render={({offers})=>{return <StayLead options={(offers.get(h.id)||[]).map(option)} initial={initialCriteria} locale={s.locale} currency={s.currency} nights={nights} clubPreview={clubPreview}/>;}}/></Suspense><a href="#rooms" className={primary+" w-full justify-center"}>{rw[5]}</a><HotelClubPanel locale={s.locale} hotel={h.name} stay={s.checkin+" – "+s.checkout}/></aside></div>
 <HotelDetailNav label={mobile[2]} items={[{href:'#hotel-gallery',label:hotelPhotoWords[s.locale][3]},{href:'#rooms',label:rw[5]},...(h.amenities.length?[{href:'#hotel-amenities',label:w[2]}]:[]),...(h.description?[{href:'#hotel-about',label:w[3]}]:[]),...(h.rating!==null?[{href:'#hotel-ratings',label:hotelLocationWords[s.locale][2]}]:[]),...((h.address||h.city)?[{href:hasHotelCoordinates(h.latitude,h.longitude)?nearbyHref(h):'#hotel-location',label:ux.map}]:[]),{href:'#hotel-support',label:mobile[2]}]}/>
 <h2 id="rooms" className="mb-3 mt-6 scroll-mt-24 text-2xl font-bold">{l[12]}</h2>

 <Suspense fallback={<div className="rounded-lg border bg-white p-4">{loadingRate}</div>}><RateBoundary load={rateLoad} render={({offers,rateError})=>{const os=offers.get(h.id)||[];const groups=new Map<string,Offer[]>();for(const o of os){const k=o.mappedIds.length===o.roomNames.length&&o.mappedIds.every(Boolean)?JSON.stringify(o.mappedIds):o.id;const g=groups.get(k)||[];g.push(o);groups.set(k,g);}return <div data-hotel-rates-settled>{rateFailure(rateError)} {!os.length&&<div className="rounded-lg border border-[#dce6e9] bg-white p-4"><p className="text-sm">{w[1]}</p>{fallback&&<div className="mt-3"><HotelHandoffButton locale={s.locale} href={fallback} hotel={h.name} checkin={s.checkin} checkout={s.checkout} rooms={s.rooms} currency={s.currency}/></div>}</div>}
 {os.length>0&&<HotelOfferComparison initial={initialCriteria} key={h.id+':'+s.checkin+':'+s.checkout+':'+s.currency+':'+nationality+':'+JSON.stringify(s.rooms)} locale={s.locale} groups={Array.from(groups.values()).sort((a,b)=>Math.min(...a.map(o=>comparisonPrice(o)??Infinity))-Math.min(...b.map(o=>comparisonPrice(o)??Infinity))).map((group,groupIndex)=>{const first=group[0];return {key:String(groupIndex),room:<>{first.roomNames.map((n,i)=><RoomOverview key={i} eager={groupIndex<2&&i<2} priority={groupIndex===0&&i===0} room={roomFacts(h,first.mappedIds[i])} name={n} locale={s.locale}/>)}</>,choices:group.map((o,index)=>{
 const checkout=hotelOfferCheckout(s,o);
 return ({...option(o,index),node:<div className={detailLayout.offerRow}><div className={detailLayout.offerFacts}>{o.referenceOnly?<><div className={detailLayout.referenceFacts}>{o.roomNames.map((n,i)=><div key={i}>{o.roomNames.length>1&&<p className="text-sm font-semibold">{n}</p>}<p className="flex items-start gap-2 text-sm font-semibold"><BoardIcon code={o.boardCodes[i]||''} size={17} className="text-[#BF0D51]"/><span>{o.boardCodes[i]||o.board[i]?boardLabel(s.locale,o.boardCodes[i]||'',o.board[i]||''):offerWords[s.locale][0]}</span></p><p className="mt-2 flex items-start gap-2 text-sm font-medium text-[#576b77]"><ShieldCheck size={17} className="shrink-0"/><span>{o.referenceCancellation?.[i]==='RFN'?terms[0]:o.referenceCancellation?.[i]==='NRFN'?terms[1]:l[7]+' : '+terms[2]}</span></p></div>)}<p className="mt-2 text-xs font-medium text-[#576b77]">{terms[2]} · {reference[1]}</p></div></>:<>{o.roomNames.map((n,i)=><div key={i}>{o.roomNames.length>1&&<p className="text-sm font-semibold">{n}</p>}<p className="flex items-center gap-2 text-base font-semibold"><BoardIcon code={o.boardCodes[i]} size={17} className="text-[#BF0D51]"/>{boardLabel(s.locale,o.boardCodes[i],o.board[i])}</p><p className={'mt-1 flex items-start gap-2 text-sm font-medium '+(o.cancellation[i].tag==='RFN'?'text-[#176444]':'text-[#576b77]')}><ShieldCheck size={16} className="mt-0.5 shrink-0"/>{o.cancellation[i].tag==='RFN'?terms[0]:o.cancellation[i].tag==='NRFN'?terms[1]:terms[2]}</p><div className={detailLayout.cancellationFacts}><span className="text-xs font-semibold text-[#465c68]">{l[7]}</span>{o.cancellation[i].policies.length?<p className="mt-1 text-xs break-words text-[#465c68]">{penalty(o.cancellation[i].policies[0])}</p>:o.cancellation[i].tag!=="NRFN"&&<p className="mt-1 text-xs text-[#576b77]">{terms[2]}</p>}{o.cancellation[i].policies.length>1&&<details className="mt-1 text-xs"><summary className="min-h-8 cursor-pointer">{l[7]}</summary>{o.cancellation[i].policies.slice(1).map((policy,j)=><p className="mt-1 break-words" key={j}>{penalty(policy)}</p>)}</details>}</div></div>)}</>}</div><div className={detailLayout.offerPrice}>{price(o)}{fallback&&<HotelHandoffButton locale={s.locale} direct={!!checkout} summary={checkout?{clubProof:o.clubProof,address:h.address,policies:o.cancellation.map(c=>c.policies.map(penalty)),photo:h.photos[0]||'',city:h.city,stars:h.stars,rating:h.rating,base:o.amount,fees:knownTotal(o)===null?null:total(o)-o.amount,terms:o.cancellation.map(c=>c.tag==='RFN'?terms[0]:c.tag==='NRFN'?terms[1]:terms[2])}:undefined} href={checkout||hotelDetailFallback(s,h.id,nationality,o.referenceOnly?[]:o.boardCodes)||fallback} hotel={h.name} checkin={s.checkin} checkout={s.checkout} rooms={s.rooms} roomNames={o.roomNames} plans={o.referenceOnly?[]:o.boardCodes.map((b,i)=>boardLabel(s.locale,b,o.board[i]))} amount={o.referenceOnly?o.amount:knownTotal(o)??o.amount} priceLabel={o.referenceOnly?reference[0]:knownTotal(o)!==null?ux.total:ux.partial} currency={s.currency}/>}<p className="text-xs text-[#576b77]">{l[17]}</p></div></div>});})};})}/>}

</div>;}}/></Suspense>
 {catalogRooms.length>0&&<details className="mb-4 rounded-xl border border-[#dce6e9] bg-white p-3 sm:p-4"><summary className="min-h-11 cursor-pointer py-2 font-semibold text-[#BF0D51]">{hotelRoomBrowseWords[s.locale][0]} ({catalogRooms.length})</summary><p className="mt-1 break-words text-xs text-[#576b77]">{catalogRooms.slice(0,3).map(room=>room.name).join(" · ")}{catalogRooms.length>3?" …":""}</p><RoomCatalogue rooms={catalogRooms} locale={s.locale} embedded/></details>}
 <HotelAdditionalInfo hotel={h} locale={s.locale} nearbyHref={(h.latitude!==null&&h.longitude!==null&&(h.latitude!==0||h.longitude!==0))||(h.city&&/^[A-Za-z]{2}$/.test(h.country))?nearbyHref(h):undefined}/></article>;})}
 {q.get("diagnostics")==="1"&&<HotelPreviewDiagnostics/>}<div id="hotel-support" className="mt-8 scroll-mt-28"><NuiteeBookingSupport locale={s.locale}/></div></main></div>;
}



