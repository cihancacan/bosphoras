import {BosphorasTravelHeader} from './BosphorasTravelChrome';
import type {TravelLocale} from '@/lib/travel/i18n';
/** Same navigation as the live travel landing page, with its existing fixed mobile and desktop chrome. */
export function HotelEngineHeader({locale,context='',hotelId=''}:{locale:TravelLocale;context?:string;hotelId?:string;currency?:string}){
 return <><BosphorasTravelHeader locale={locale} activeService="hotels" bookingSupport serviceNavigation hotelEngineContext={context} hotelEngineId={hotelId} hotelEngineClubHref={"https://www.bosphoras.com/club?lang="+locale}/><div aria-hidden="true" className="h-[66px] md:h-[74px]"/></>;
}
