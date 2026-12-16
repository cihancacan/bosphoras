import type {TravelLocale} from '@/lib/travel/i18n';
import type {Hotel} from '@/lib/travel/hotelEngineSupplier';
export const detailWords:Record<TravelLocale,readonly string[]>={
fr:['Consulter les disponibilités chez Nuitée','Les tarifs publics de cet hôtel ne sont pas encore vérifiés sur BOSPHORAS. Continuez sur notre espace de réservation pour le même séjour.','Équipements','À propos de cet hôtel','avis','Réessayer','nuits','voyageurs','chambres','Vérifier les tarifs'],
en:['Check availability with Nuitée','Public rates for this hotel have not yet been verified on BOSPHORAS. Continue to our booking site for the same stay.','Amenities','About this hotel','reviews','Try again','nights','guests','rooms','Check rates'],
tr:['Nuitée üzerinden müsaitliği kontrol edin','Bu otelin herkese açık fiyatları henüz BOSPHORAS üzerinde doğrulanmadı. Aynı konaklama için rezervasyon sitemize devam edin.','Olanaklar','Otel hakkında','yorum','Tekrar deneyin','gece','misafir','oda','Fiyatları kontrol edin'],
de:['Verfügbarkeit bei Nuitée prüfen','Die öffentlichen Preise dieses Hotels wurden auf BOSPHORAS noch nicht bestätigt. Fahren Sie für denselben Aufenthalt auf unserer Buchungsseite fort.','Ausstattung','Über dieses Hotel','Bewertungen','Erneut versuchen','Nächte','Gäste','Zimmer','Preise prüfen'],
es:['Consultar disponibilidad en Nuitée','Las tarifas públicas de este hotel aún no están verificadas en BOSPHORAS. Continúe en nuestra web de reservas para la misma estancia.','Servicios','Sobre este hotel','opiniones','Reintentar','noches','huéspedes','habitaciones','Consultar tarifas'],
it:['Verifica disponibilità su Nuitée','Le tariffe pubbliche di questo hotel non sono ancora verificate su BOSPHORAS. Continua sul nostro sito di prenotazione per lo stesso soggiorno.','Servizi','Informazioni sull’hotel','recensioni','Riprova','notti','ospiti','camere','Verifica tariffe'],
pt:['Consultar disponibilidade na Nuitée','As tarifas públicas deste hotel ainda não foram verificadas na BOSPHORAS. Continue no nosso site de reservas para a mesma estadia.','Comodidades','Sobre este hotel','avaliações','Tentar novamente','noites','hóspedes','quartos','Consultar tarifas'],
ru:['Проверить наличие на Nuitée','Публичные тарифы этого отеля пока не подтверждены на BOSPHORAS. Продолжите на нашем сайте бронирования с теми же параметрами.','Удобства','Об отеле','отзывов','Повторить','ночей','гостей','номеров','Проверить цены'],
ar:['تحقق من التوافر عبر Nuitée','لم يتم التحقق بعد من الأسعار العامة لهذا الفندق على BOSPHORAS. تابع على موقع الحجز لدينا لنفس الإقامة.','المرافق','عن الفندق','تقييمات','إعادة المحاولة','ليالٍ','ضيوف','غرف','تحقق من الأسعار'],
zh:['在 Nuitée 查询空房','此酒店的公开价格尚未在 BOSPHORAS 得到验证。请前往我们的预订网站继续查询同一行程。','设施','酒店简介','条评价','重试','晚','位客人','间房','查询价格']
};
export function HotelAdditionalInfo({hotel,locale}:{hotel:Hotel;locale:TravelLocale}){
 const w=detailWords[locale];
 return <div className="mt-6 space-y-4">{hotel.amenities.length>0&&<section className="rounded-xl border border-[#dce6e9] bg-white p-4 sm:p-5"><h2 className="mb-3 text-xl font-bold">{w[2]}</h2><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{hotel.amenities.map(a=><span key={a} className="min-w-0 break-words text-sm text-[#465c68]">{a}</span>)}</div></section>}{hotel.description&&<section className="rounded-xl border border-[#dce6e9] bg-white p-4 sm:p-5"><h2 className="mb-3 text-xl font-bold">{w[3]}</h2><p className="whitespace-pre-line break-words text-sm leading-relaxed text-[#465c68]">{hotel.description}</p></section>}</div>;
}
