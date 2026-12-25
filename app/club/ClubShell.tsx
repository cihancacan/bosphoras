import {cookies,headers} from 'next/headers';
import {isTravelLocale,travelLanguageInfo,type TravelLocale} from '@/lib/travel/i18n';
import {preferredTravelLanguage,travelLanguageCookie} from '@/lib/travel/languagePreference';
import {BosphorasTravelGuideHeader,BosphorasTravelFooter} from '@/components/travel/BosphorasTravelChrome';
export function resolveClubLocale(value:string|string[]|undefined):TravelLocale{
 return typeof value==='string'&&isTravelLocale(value)?value:preferredTravelLanguage(headers().get('accept-language'),cookies().get(travelLanguageCookie)?.value);
}
export default function ClubShell({locale,children,path='/club'}:{locale:TravelLocale;children:React.ReactNode;path?:string}){
 return <div lang={locale} dir={locale==='ar'?'rtl':'ltr'}><BosphorasTravelGuideHeader locale={locale} slug="" activeService="club" allowedLanguages={travelLanguageInfo.map(x=>x.code)}/>{children}<BosphorasTravelFooter locale={locale} bookingSupport/></div>;
}
