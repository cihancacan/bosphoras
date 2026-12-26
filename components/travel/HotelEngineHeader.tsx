import {CalendarCheck,Globe2,Menu,UserRound,Headphones} from 'lucide-react';
import {AnimatedTravelLogo} from './AnimatedTravelLogo';
import {bookingCollectionPath} from '@/lib/travel/collectionPresentation';
import {travelLanguageInfo,type TravelLocale} from '@/lib/travel/i18n';
import {getNuiteeMemberHref,NUITEE_MANAGE_BOOKINGS_URL} from '@/lib/travel/nuiteeWhiteLabel';
import {hotelUxWords} from './hotelUxWords';
export function HotelEngineHeader({locale,context='',hotelId='',currency='EUR'}:{locale:TravelLocale;context?:string;hotelId?:string;currency?:string}){
 const w=hotelUxWords(locale);
 const manage=new URL(NUITEE_MANAGE_BOOKINGS_URL);manage.searchParams.set('language',locale);manage.searchParams.set('currency',currency);
 const home=bookingCollectionPath(locale);
 function languageHref(loc:TravelLocale){if(!context)return '/travel/search?language='+loc;const q=new URLSearchParams(context);q.set('language',loc);return (hotelId?'/travel/hotel/'+hotelId:'/travel/search')+'?'+q.toString();}
 return <header className="relative z-30 border-b border-[#dce6e9] bg-white"><div className="mx-auto flex min-h-[64px] max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
  <a href={home} aria-label="Bosphoras" className="flex min-w-0 items-center"><AnimatedTravelLogo className="w-[128px] sm:w-[170px]"/></a>
  <nav className="flex min-w-0 items-center gap-1 sm:gap-3">
   <a className="flex min-h-11 min-w-0 items-center gap-1 rounded-lg px-2 text-sm font-semibold [overflow-wrap:anywhere]" href={manage.href}><CalendarCheck size={19} className="shrink-0" aria-hidden="true"/><span>{w.bookings}</span></a>
   <details className="relative"><summary aria-label={w.settings+' / '+w.help} className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-lg border border-[#dce6e9] px-2 gap-1"><Menu size={20} aria-hidden="true"/><span className="hidden text-xs font-semibold sm:inline">{locale.toUpperCase()} · {currency}</span></summary>
    <div className="absolute end-0 z-50 mt-2 w-[min(280px,85vw)] rounded-xl border border-[#dce6e9] bg-white p-3 shadow-lg">
     <a href={getNuiteeMemberHref(locale,'account')||manage.href} className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold"><UserRound size={18}/>{locale==='fr'?'Mon compte':locale==='en'?'My account':w.bookings}</a>
     <a href="/club" className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold">Bosphoras Club</a>
     <a href="#hotel-support" className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold"><Headphones size={18}/>{w.help}</a>
     <p className="mt-2 flex items-center gap-2 border-t pt-3 text-xs font-semibold"><Globe2 size={16}/>{w.settings}</p><div className="mt-1 grid grid-cols-2 gap-1">{travelLanguageInfo.map(l=><a key={l.code} lang={l.code} aria-current={locale===l.code?'true':undefined} href={languageHref(l.code)} className={'flex min-h-11 items-center rounded-lg px-2 text-sm '+(locale===l.code?'bg-[#f5f7f8] font-bold text-[#BF0D51]':'')}>{l.nativeName}</a>)}</div>
     {context&&<a href="#hotel-edit-search" className="flex min-h-11 items-center px-2 text-sm font-semibold text-[#BF0D51]">{w.currency} · {currency}</a>}
    </div>
   </details>
  </nav>
 </div></header>;
}

