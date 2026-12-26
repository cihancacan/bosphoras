import styles from './HotelDetailLayout.module.css';
import {hotelDescriptionText} from '@/lib/travel/hotelEngineContent';
import {HotelRating,AmenityIcon} from './HotelVisuals';
import {MapPin,Map as MapIcon,ChevronDown,Info,Star,ArrowRight,Sparkles} from 'lucide-react';
import {hotelUxWords} from './hotelUxWords';
import type {TravelLocale} from '@/lib/travel/i18n';
import { hotelLocationWords } from './hotelLocationWords';
import { HotelNavigationLink } from './HotelSearchProgress';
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
export function HotelAdditionalInfo({hotel,locale,nearbyHref}:{hotel:Hotel;locale:TravelLocale;nearbyHref?:string}){
 const w=detailWords[locale], loc=hotelLocationWords[locale];
 const address=[...new Set([hotel.address,hotel.city,hotel.country.length===2?'':hotel.country].filter(Boolean))].join(' · ');
 const rating=hotel.rating!==null?new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(hotel.rating):null;
 const description=hotelDescriptionText(hotel.description);
 return <div className={styles.additionalInfo}>
 {hotel.amenities.length>0&&<details id="hotel-amenities" className={styles.infoCard} open><summary><span><Sparkles size={21}/>{w[2]}</span><ChevronDown size={19}/></summary><div className={styles.amenityGrid}>{hotel.amenities.map(a=><div key={a}><AmenityIcon name={a} size={20}/><span>{a}</span></div>)}</div></details>}
 {description&&<details id="hotel-about" className={styles.infoCard} open><summary><span><Info size={21}/>{w[3]}</span><ChevronDown size={19}/></summary><p className={styles.description}>{description}</p></details>}
 {rating!==null&&<section id="hotel-ratings" className={styles.infoCard}><h2><Star size={21}/>{loc[2]}</h2><div className="mt-4 flex flex-wrap items-center gap-3"><HotelRating rating={hotel.rating} count={hotel.reviewCount} locale={locale}/><p className="text-sm text-[#465c68]">{loc[3]}</p></div></section>}
 {(address||nearbyHref)&&<section id="hotel-location" className={styles.infoCard}><h2><MapPin size={21}/>{loc[0]}</h2><div className={styles.locationCard}>{address&&<div className={styles.locationAddress}><span className={styles.locationPin}><MapPin size={25}/></span><div><p className="text-xs font-semibold text-[#576b77]">{loc[1]}</p><p className="mt-1 break-words font-semibold">{address}</p></div></div>}{nearbyHref&&<HotelNavigationLink href={nearbyHref} locale={locale} className={styles.locationButton}><MapIcon size={19}/>{hotelUxWords(locale).map}<ArrowRight size={17}/></HotelNavigationLink>}</div></section>}
 </div>;
}
