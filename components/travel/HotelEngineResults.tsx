import { HotelAdditionalInfo, detailWords } from './HotelEngineInfo';
import { hotelDetailFallback } from '@/lib/travel/hotelEngineHandoff';
import { HotelGallery, HotelPhoto } from './HotelEnginePhotos';
import { HotelResultFilters } from './HotelResultFilters';
import { notFound, redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { Header } from '@/components/travel/TravelPages';
import { NuiteeBookingSupport } from '@/components/travel/NuiteeBookingSupport';
import { TravelMarketPhone } from '@/components/travel/TravelMarketIdentity';
import { HotelReservationSearch } from '@/components/travel/HotelReservationSearch';
import { bookingCollectionPath } from '@/lib/travel/collectionPresentation';
import { NUITEE_WHITE_LABEL_ORIGIN } from '@/lib/travel/nuiteeWhiteLabel';
import { hotelEnginePreviewEnabled } from '@/lib/travel/hotelEnginePreviewGuard';
import { parseStay,stayQuery,validHotelId } from '@/lib/travel/hotelEngineStay';
import { catalogue,exactHotel,rates,roomPhoto,type Hotel,type Offer } from '@/lib/travel/hotelEngineSupplier';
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
export async function HotelEngineResults({searchParams,hotelId}:{searchParams:Params;hotelId?:string}) {
 if(!hotelEnginePreviewEnabled())notFound();
 const q=new URLSearchParams();for(const [k,v] of Object.entries(searchParams))if(typeof v==='string')q.set(k,v);
 if(hotelId){if(!validHotelId(hotelId))notFound();q.set('hotelId',hotelId);}
 const s=parseStay(q);if(!s)notFound();
 const l=copy[s.locale], w=detailWords[s.locale], nights=(Date.parse(s.checkout)-Date.parse(s.checkin))/86400000;
 const market=headers().get('x-vercel-ip-country')||'FR';
 const nationality=/^[A-Z]{2}$/.test((q.get('nationality')||'').toUpperCase())?q.get('nationality')!.toUpperCase():/^[A-Z]{2}$/.test(market)?market:'FR';
 const context=stayQuery(s);context.set('nationality',nationality);
 const detailHref=(id:string)=>'/travel/hotel/'+id+'?'+context.toString();
 const returnContext=new URLSearchParams(context);returnContext.delete('hotelId');
 const retryHref=(hotelId?'/travel/hotel/'+hotelId:'/travel/search')+'?'+context.toString();
 const dateLabel=(d:string)=>new Intl.DateTimeFormat(s.locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
 const money=(a:number,c:string)=>{try{return new Intl.NumberFormat(s.locale,{style:'currency',currency:c}).format(a);}catch{return a.toFixed(2)+' '+c;}};
 let hotels:Hotel[]=[],offers=new Map<string,Offer[]>(),error=false,rateError=false;
 try {hotels=await catalogue(s);}catch{error=true;}
 if(!error&&!hotelId){
  if(s.hotelId)redirect(detailHref(s.hotelId));
  if(s.kind==='hotel'){const h=exactHotel(hotels,s.name);if(h)redirect(detailHref(h.id));}
 }
 if(!error&&hotels.length&&!(s.kind==='hotel'&&!hotelId))try{offers=await rates(s,hotels.map(h=>h.id),nationality,!!hotelId);}catch{rateError=true;}
 const ambiguous=s.kind==='hotel'&&!hotelId;
 const image=(src:string|undefined,alt:string,cls:string)=><HotelPhoto src={src} alt={alt} className={cls}/>;
 const total=(o:Offer)=>o.amount+o.fees.filter(f=>f.currency===o.currency&&Number.isFinite(f.amount)).reduce((a,f)=>a+f.amount,0);
 const knownTotal=(o:Offer)=>o.fees.every(f=>f.currency===o.currency&&Number.isFinite(f.amount))?total(o):null;
 const freeCancel=(o:Offer)=>o.cancellation.length>0&&o.cancellation.every(c=>c.tag==='RFN');
 function price(o:Offer){return <div><p className="text-2xl font-bold tabular-nums">{money(o.amount,o.currency)}</p><p className="text-xs text-[#576b77]">{l[4]} · {money(o.amount/nights,o.currency)} {l[5]}</p>{o.fees.map((f,i)=><p key={i} className="text-xs text-[#576b77]">{l[6]}: {Number.isFinite(f.amount)?money(f.amount,f.currency):'—'} {f.description}</p>)}{o.fees.length>0&&o.fees.every(f=>f.currency===o.currency&&Number.isFinite(f.amount))&&<p className="mt-1 text-sm font-semibold">{l[13]}: {money(total(o),o.currency)}</p>}</div>;}
 function checkout(o:Offer){const u=new URL('/booking',NUITEE_WHITE_LABEL_ORIGIN);u.searchParams.set('offerId',o.id);u.searchParams.set('language',s!.locale);u.searchParams.set('currency',s!.currency);u.searchParams.set('clientReference','bosphoras_search');u.searchParams.set('nationality',nationality);return u.href;}
 return <div lang={s.locale} dir={s.locale==='ar'?'rtl':'ltr'} className="min-h-screen bg-[#f5f7f8] text-[#183341]"><Header locale={s.locale} slug=""/><main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
 <div className="rounded-xl border border-[#dce6e9] bg-white p-4">
 <div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="break-words text-xl font-bold">{hotelId?hotels[0]?.name||s.name:s.name||l[0]}</p><p className="text-sm text-[#576b77]">{dateLabel(s.checkin)} – {dateLabel(s.checkout)} · {nights} {w[6]} · {s.rooms.length} {w[8]} · {s.rooms.reduce((n,r)=>n+r.adults+r.children.length,0)} {w[7]}</p></div><TravelMarketPhone/></div>
 <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-[#BF0D51]">{l[3]}</summary><div className="mt-3"><HotelReservationSearch compact locale={s.locale} origin={NUITEE_WHITE_LABEL_ORIGIN} initialUrl={null} previewCurrency={s.currency} previewNationality={nationality} initial={s.placeId?{place:{place_id:s.placeId,description:s.name,types:s.kind==='hotel'?['lodging']:[]},checkin:s.checkin,checkout:s.checkout,rooms:s.rooms}:undefined}/></div></details>
 <form className="mt-3 flex flex-wrap items-end gap-2" method="get" action={hotelId?'/travel/hotel/'+hotelId:'/travel/search'}>{Array.from(context.entries()).filter(([k])=>k!=='nationality'&&k!=='currency').map(([k,v])=><input key={k} type="hidden" name={k} value={v}/>)}<label className="text-xs">{l[15]}<input className="ml-2 w-16 rounded border p-1 uppercase" name="nationality" defaultValue={nationality} pattern="[A-Za-z]{2}" maxLength={2}/></label><select aria-label="Currency" name="currency" defaultValue={s.currency} className="rounded border p-1 text-sm">{['EUR','USD','GBP','TRY'].map(c=><option key={c}>{c}</option>)}</select><button className="rounded border px-3 py-1 text-sm">{l[16]}</button></form>
 </div><p className="my-3 text-xs text-[#576b77]">Preview · {l[18]}</p>
 {hotelId&&<a href={s.placeId?'/travel/search?'+returnContext.toString():bookingCollectionPath(s.locale)} className="mb-3 inline-block text-sm font-semibold text-[#BF0D51]">{l[2]}</a>}
 {error&&<p className="rounded-lg border bg-white p-5" role="alert">{l[10]} <a href={bookingCollectionPath(s.locale)} className="underline">{l[3]}</a></p>}
 {!error&&!hotels.length&&<p className="rounded-lg border bg-white p-5">{l[19]}</p>}
 {rateError&&<p className="rounded-lg border bg-white p-4" role="alert">{l[10]} <a className="font-semibold text-[#BF0D51] underline" href={retryHref}>{w[5]}</a></p>}
 {ambiguous&&<h1 className="my-4 text-2xl font-bold">{l[11]}</h1>}
 {!hotelId&&hotels.length>0&&<HotelResultFilters locale={s.locale} currency={s.currency} cacheKey={context.toString()} items={hotels.map(h=>{const os=offers.get(h.id)||[];const o=os[0];return {id:h.id,name:h.name,stars:h.stars,rating:h.rating,price:o?knownTotal(o):null,refundable:os.some(freeCancel),node:<article key={h.id} className="grid min-w-0 gap-4 overflow-hidden rounded-xl border border-[#dce6e9] bg-white p-3 sm:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)_220px]">
 {image(h.photos[0],h.name,'aspect-[4/3] w-full rounded-lg object-cover')}
 <div className="min-w-0 break-words"><h2 className="text-xl font-bold">{h.name}</h2>{h.stars!==null&&<p className="text-[#a17d48]">{'★'.repeat(Math.max(0,Math.min(5,Math.floor(h.stars))))}</p>}<p className="mt-2 text-sm text-[#576b77]">{h.address} · {h.city}</p>{h.rating!==null&&<span className="mt-3 inline-block rounded bg-[#183341] px-2 py-1 text-sm font-bold text-white">{h.rating}</span>}{h.reviewCount!==null&&<span className="ms-2 text-xs text-[#576b77]">{h.reviewCount} {w[4]}</span>}<div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs text-[#576b77]">{h.amenities.slice(0,3).map(a=><span key={a}>{a}</span>)}</div></div>
 <div className="flex min-w-0 flex-col justify-end gap-3 lg:border-s lg:ps-4">{o?price(o):!ambiguous&&!rateError?<p className="text-xs">{l[9]}</p>:null}<a className={primary} href={detailHref(h.id)}>{l[1]}</a></div></article>};})}/>}
 {hotelId&&hotels.map(h=>{const os=offers.get(h.id)||[];const groups=new Map<string,Offer[]>();for(const o of os){const k=o.mappedIds.length===o.roomNames.length&&o.mappedIds.every(Boolean)?JSON.stringify(o.mappedIds):o.id;const g=groups.get(k)||[];g.push(o);groups.set(k,g);}const fallback=hotelDetailFallback(s,h.id,nationality);return <article key={h.id}><div className="my-4 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h1 className="break-words text-3xl font-bold">{h.name}</h1>{h.stars!==null&&<span className="text-[#a17d48]">{'★'.repeat(Math.max(0,Math.min(5,Math.floor(h.stars))))}</span>}{h.rating!==null&&<span className="ms-2 rounded bg-[#183341] px-2 py-1 text-sm font-bold text-white">{h.rating}</span>}{h.reviewCount!==null&&<span className="ms-2 text-xs text-[#576b77]">{h.reviewCount} {w[4]}</span>}<p className="mt-2 break-words text-sm text-[#576b77]">{h.address}</p></div>{os.length>0&&<a href="#rooms" className={primary}>{l[1]}</a>}</div><HotelGallery photos={h.photos} name={h.name}/>
 <h2 id="rooms" className="mb-3 scroll-mt-24 text-2xl font-bold">{l[12]}</h2>
 {!os.length&&<div className="rounded-lg border border-[#dce6e9] bg-white p-4"><p className="text-sm">{w[1]}</p>{fallback&&<a className={primary+' mt-3'} href={fallback} rel="sponsored noreferrer">{w[0]}</a>}</div>}
 <div className="space-y-4">{Array.from(groups.entries()).map(([key,group])=>{const first=group[0];return <section key={key} className="overflow-hidden rounded-xl border border-[#dce6e9] bg-white"><div className="grid gap-3 border-b border-[#dce6e9] bg-[#f9fafb] p-4">{first.roomNames.map((n,i)=>{const p=roomPhoto(h,first.mappedIds[i]);return <div key={i} className="flex items-center gap-3">{p&&image(p,n,'h-24 w-32 shrink-0 rounded-lg object-cover')}<h3 className="min-w-0 break-words text-lg font-bold">{n}</h3></div>;})}</div>
 <div className="divide-y divide-[#dce6e9]">{group.map(o=><div key={o.id} className="grid min-w-0 gap-3 p-4 md:grid-cols-[minmax(0,1fr)_240px]"><div className="min-w-0 space-y-2">{o.roomNames.map((n,i)=><div key={i}>{o.roomNames.length>1&&<p className="text-sm font-semibold">{n}</p>}<p className="break-words text-sm font-semibold">{o.board[i]||'—'}</p><details className="mt-2 text-xs"><summary className="cursor-pointer">{l[7]} · {o.cancellation[i].tag||'—'}</summary>{o.cancellation[i].policies.map((p,j)=><p key={j}>{p.cancelTime} {p.timezone} · {typeof p.amount==='number'?money(p.amount,p.currency||o.currency):'—'}</p>)}</details></div>)}</div><div className="flex min-w-0 flex-col justify-end gap-2 md:border-s md:ps-4">{price(o)}{process.env.HOTEL_ENGINE_CHECKOUT_VERIFIED==='true'?<a href={checkout(o)} className={primary} rel="sponsored noreferrer">{l[8]}</a>:<button disabled className="rounded-lg bg-[#e5e9eb] p-3 text-sm text-[#576b77]">{l[14]}</button>}<p className="text-xs">{l[17]}</p></div></div>)}</div></section>;})}</div>
 <HotelAdditionalInfo hotel={h} locale={s.locale}/></article>;})}
 <div className="mt-8"><NuiteeBookingSupport locale={s.locale}/></div></main></div>;
}
