import {cookies,headers} from 'next/headers';
import Link from 'next/link';
import {isTravelLocale,travelLanguageInfo,type TravelLocale} from '@/lib/travel/i18n';
import {preferredTravelLanguage,travelLanguageCookie} from '@/lib/travel/languagePreference';
import {BosphorasTravelGuideHeader,BosphorasTravelFooter} from '@/components/travel/BosphorasTravelChrome';
import {clubCopy,clubHref} from './copy';
export function resolveClubLocale(value:string|string[]|undefined):TravelLocale{
 return typeof value==='string'&&isTravelLocale(value)?value:preferredTravelLanguage(headers().get('accept-language'),cookies().get(travelLanguageCookie)?.value);
}
export default function ClubShell({locale,children,path='/club'}:{locale:TravelLocale;children:React.ReactNode;path?:string}){
 return <div lang={locale} dir={locale==='ar'?'rtl':'ltr'}><BosphorasTravelGuideHeader locale={locale} slug="" allowedLanguages={[locale]}/><nav aria-label={clubCopy[locale].language} className="border-b border-[#e2e9ee] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-2 sm:px-8"><Link href={clubHref('/club/dashboard',locale)} className="shrink-0 text-xs font-semibold text-[#BF0D51]">{clubCopy[locale].dashboard}</Link><details className="relative z-30"><summary className="cursor-pointer text-xs font-medium text-[#172c3c]">{travelLanguageInfo.find(x=>x.code===locale)?.nativeName}</summary><div className="absolute end-0 mt-2 grid w-56 grid-cols-2 gap-1 rounded-xl border border-[#e2e9ee] bg-white p-2 shadow-lg">{travelLanguageInfo.map(x=><Link key={x.code} href={clubHref(path,x.code)} lang={x.code} aria-current={locale===x.code?'page':undefined} className={'rounded-md px-2 py-2 text-xs '+(locale===x.code?'bg-[#FFF2F6] font-bold text-[#BF0D51]':'text-[#172c3c]')}>{x.nativeName}</Link>)}</div></details></div></nav>{children}<BosphorasTravelFooter locale={locale} bookingSupport/></div>;
}
