'use client';

import Link from 'next/link';
import Image from 'next/image';
import { saveClubStay } from './ClubStayReturn';
import { rememberTravelLanguage } from '@/lib/travel/languagePreference';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ArrowRight, CalendarCheck, Cpu, BedDouble, BookOpenText, ChevronDown, Compass, Globe2, Headphones, Home, Menu, Plane, PlaneTakeoff, Search, UserRound, X } from 'lucide-react';
import { travelLanguageInfo, type TravelLocale, travelHref, travelKeywordTitles, travelText } from '@/lib/travel/i18n';
import { additionalBookingServicesPaused, bookingCollectionPath, hotelBookingLabels, privateTravelLabels } from '@/lib/travel/collectionPresentation';
import { getNuiteeMemberHref, NUITEE_MANAGE_BOOKINGS_URL } from '@/lib/travel/nuiteeWhiteLabel';
import { travelBrandCopy } from '@/lib/travel/travelBrandCopy';
import { whyTravelCopy } from './whyTravelCopy';
import { TravelNewsletter } from './TravelNewsletter';
import { institutionalCopy, bookingNavLabels } from './travelInstitutionalCopy';
import { AnimatedTravelLogo } from './AnimatedTravelLogo';
import { NuiteeBookingSupport, reservationSupportId, reservationSupportLabel } from '@/components/travel/NuiteeBookingSupport';

const labels:Record<TravelLocale,{
  search:string;explore:string;private:string;menu:string;close:string;
  languages:string;destinations:string;guides:string;contact:string;support:string;book:string;
  stays:string;flights:string;cars:string;activities:string;about:string;footer:string;
  legal:string;privacy:string;terms:string;partner:string;privateDesc:string;partnerInfo:string;
}>={
 fr:{search:'Rechercher',explore:'Explorer',private:'Privé',menu:'Menu',close:'Fermer',languages:'Langues',destinations:'Destinations',guides:'Guides',contact:'Contact',support:'Aide & contact',book:'Réserver',stays:'Séjours',flights:'Vols',cars:'Voitures',activities:'Activités',about:'Bosphoras',footer:'Navigation du pied de page',legal:'Informations légales',privacy:'Confidentialité',terms:'Conditions d’utilisation',partner:'Réservation auprès de partenaires',privateDesc:'Jets, hélicoptères et yachts',partnerInfo:'Les tarifs, les disponibilités et les paiements sont gérés selon les conditions du fournisseur de réservation.'},
 en:{search:'Search',explore:'Explore',private:'Private',menu:'Menu',close:'Close',languages:'Languages',destinations:'Destinations',guides:'Guides',contact:'Contact',support:'Help & contact',book:'Book',stays:'Stays',flights:'Flights',cars:'Cars',activities:'Activities',about:'Bosphoras',footer:'Footer navigation',legal:'Legal information',privacy:'Privacy',terms:'Terms of use',partner:'Booking with partners',privateDesc:'Jets, helicopters and yachts',partnerInfo:'Prices, availability and payment are subject to the booking provider’s terms.'},
 ru:{search:'Поиск',explore:'Обзор',private:'Частное',menu:'Меню',close:'Закрыть',languages:'Языки',destinations:'Направления',guides:'Гиды',contact:'Контакты',support:'Помощь и контакты',book:'Бронирование',stays:'Проживание',flights:'Авиабилеты',cars:'Авто',activities:'Экскурсии',about:'Bosphoras',footer:'Навигация внизу страницы',legal:'Правовая информация',privacy:'Конфиденциальность',terms:'Условия использования',partner:'Бронирование через партнёров',privateDesc:'Частные самолёты, вертолёты и яхты',partnerInfo:'Цены, наличие и оплата регулируются условиями поставщика услуг бронирования.'},
 ar:{search:'بحث',explore:'اكتشف',private:'خاص',menu:'القائمة',close:'إغلاق',languages:'اللغات',destinations:'الوجهات',guides:'الأدلة',contact:'اتصل بنا',support:'المساعدة والاتصال',book:'احجز',stays:'الإقامات',flights:'الرحلات',cars:'السيارات',activities:'الأنشطة',about:'Bosphoras',footer:'روابط أسفل الصفحة',legal:'معلومات قانونية',privacy:'الخصوصية',terms:'شروط الاستخدام',partner:'الحجز عبر الشركاء',privateDesc:'طائرات خاصة ومروحيات ويخوت',partnerInfo:'تخضع الأسعار والتوافر والدفع لشروط شريك الحجز.'},
 de:{search:'Suchen',explore:'Entdecken',private:'Privat',menu:'Menü',close:'Schließen',languages:'Sprachen',destinations:'Reiseziele',guides:'Reiseführer',contact:'Kontakt',support:'Hilfe & Kontakt',book:'Buchen',stays:'Unterkünfte',flights:'Flüge',cars:'Autos',activities:'Aktivitäten',about:'Bosphoras',footer:'Fußzeilennavigation',legal:'Rechtliches',privacy:'Datenschutz',terms:'Nutzungsbedingungen',partner:'Buchung über Partner',privateDesc:'Privatjets, Hubschrauber und Yachten',partnerInfo:'Preise, Verfügbarkeit und Zahlungen unterliegen den Bedingungen des jeweiligen Buchungspartners.'},
 tr:{search:'Ara',explore:'Keşfet',private:'Özel',menu:'Menü',close:'Kapat',languages:'Diller',destinations:'Destinasyonlar',guides:'Rehberler',contact:'İletişim',support:'Yardım ve iletişim',book:'Rezervasyon',stays:'Konaklama',flights:'Uçuşlar',cars:'Araçlar',activities:'Aktiviteler',about:'Bosphoras',footer:'Alt menü',legal:'Yasal bilgiler',privacy:'Gizlilik',terms:'Kullanım koşulları',partner:'İş ortaklarımızla rezervasyon',privateDesc:'Özel jetler, helikopterler ve yatlar',partnerInfo:'Fiyatlar, müsaitlik ve ödemeler rezervasyon sağlayıcısının koşullarına tabidir.'},
 es:{search:'Buscar',explore:'Explorar',private:'Privado',menu:'Menú',close:'Cerrar',languages:'Idiomas',destinations:'Destinos',guides:'Guías',contact:'Contacto',support:'Ayuda y contacto',book:'Reservar',stays:'Estancias',flights:'Vuelos',cars:'Coches',activities:'Actividades',about:'Bosphoras',footer:'Navegación del pie de página',legal:'Información legal',privacy:'Privacidad',terms:'Condiciones de uso',partner:'Reservas con socios',privateDesc:'Jets, helicópteros y yates privados',partnerInfo:'Los precios, la disponibilidad y los pagos se rigen por las condiciones del proveedor de reservas.'},
 zh:{search:'搜索',explore:'探索',private:'私人',menu:'菜单',close:'关闭',languages:'语言',destinations:'目的地',guides:'指南',contact:'联系',support:'帮助与联系',book:'预订',stays:'住宿',flights:'航班',cars:'租车',activities:'活动',about:'Bosphoras',footer:'页脚导航',legal:'法律信息',privacy:'隐私',terms:'使用条款',partner:'合作伙伴预订',privateDesc:'私人飞机、直升机与游艇',partnerInfo:'价格、房态和付款均以预订服务商的条款为准。'},
 pt:{search:'Buscar',explore:'Explorar',private:'Privado',menu:'Menu',close:'Fechar',languages:'Idiomas',destinations:'Destinos',guides:'Guias',contact:'Contato',support:'Ajuda e contato',book:'Reservar',stays:'Estadias',flights:'Voos',cars:'Carros',activities:'Atividades',about:'Bosphoras',footer:'Navegação do rodapé',legal:'Informações legais',privacy:'Privacidade',terms:'Termos de uso',partner:'Reserva com parceiros',privateDesc:'Jatos, helicópteros e iates particulares',partnerInfo:'Preços, disponibilidade e pagamentos seguem as condições do parceiro de reservas.'},
 it:{search:'Cerca',explore:'Esplora',private:'Privato',menu:'Menu',close:'Chiudi',languages:'Lingue',destinations:'Destinazioni',guides:'Guide',contact:'Contatti',support:'Assistenza e contatti',book:'Prenota',stays:'Soggiorni',flights:'Voli',cars:'Auto',activities:'Attività',about:'Bosphoras',footer:'Navigazione a piè di pagina',legal:'Informazioni legali',privacy:'Privacy',terms:'Condizioni d’uso',partner:'Prenotazione con partner',privateDesc:'Jet, elicotteri e yacht privati',partnerInfo:'Prezzi, disponibilità e pagamenti sono soggetti alle condizioni del fornitore della prenotazione.'}
};

// Account navigation deliberately opens the verified supplier home, not an unverified login route.
const memberActions:Record<TravelLocale,{login:string;register:string}>={
 fr:{login:'Connexion',register:'S’inscrire'},en:{login:'Sign in',register:'Sign up'},
 ru:{login:'Войти',register:'Регистрация'},ar:{login:'تسجيل الدخول',register:'إنشاء حساب'},
 de:{login:'Anmelden',register:'Registrieren'},tr:{login:'Giriş yap',register:'Kayıt ol'},
 es:{login:'Iniciar sesión',register:'Registrarse'},zh:{login:'登录',register:'注册'},
 pt:{login:'Entrar',register:'Criar conta'},it:{login:'Accedi',register:'Registrati'}
};
const memberLabels:Record<TravelLocale,string>={
  "fr": "Mon espace Bosphoras",
  "en": "My Bosphoras account",
  "de": "Mein Bosphoras-Konto",
  "tr": "Bosphoras hesabım",
  "es": "Mi cuenta Bosphoras",
  "it": "Il mio account Bosphoras",
  "pt": "Minha conta Bosphoras",
  "ru": "Мой аккаунт Bosphoras",
  "ar": "حسابي في Bosphoras",
  "zh": "我的 Bosphoras 账户"
};
const keyForLanguage=(loc:TravelLocale)=>(loc==='fr'?'FR':loc==='pt'?'PT-BR':loc.toUpperCase());
export function bookingPageHref(locale:TravelLocale,service?:string){
 const url=bookingCollectionPath(locale);
 return url+(service?'?service='+encodeURIComponent(service):'');
}
function jump(id:string) {
 const target=document.getElementById(id);
 if (target) target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}
export function BosphorasTravelHeader({locale,activeService,onPrivate,guideSlug,allowedLanguages,bookingSupport=additionalBookingServicesPaused,serviceNavigation=false,hotelEngineContext,hotelEngineId,hotelEngineClubHref}:{
 locale:TravelLocale;activeService:string;onPrivate?:()=>void;
 guideSlug?:string; allowedLanguages?:TravelLocale[]; bookingSupport?:boolean; serviceNavigation?:boolean;hotelEngineContext?:string;hotelEngineId?:string;hotelEngineClubHref?:string;
}){
 const router=useRouter();
 const isHotelEngine=hotelEngineContext!==undefined;
 const pathname=usePathname();
 const onClub=activeService==='club'||pathname?.startsWith('/club');
 const clubPath=(loc:TravelLocale)=>'/club?lang='+loc;
 const accountPath='/club/dashboard?lang='+locale;
 const [menuOpen,setMenuOpen]=useState(false);
 const [languagesOpen,setLanguagesOpen]=useState(false);
 const [menuLanguagesOpen,setMenuLanguagesOpen]=useState(false);
 const label=labels[locale];
 const loginHref=getNuiteeMemberHref(locale,'login'), registerHref=getNuiteeMemberHref(locale,'register');
 const memberAction=memberActions[locale];
 const hotelLabel=additionalBookingServicesPaused?hotelBookingLabels[locale]:label.stays;
 const currentService=activeService==='homes'?'villas':activeService;
 const languageHref=(loc:TravelLocale)=>hotelEngineContext!==undefined?engineLanguageHref(loc):onClub?((pathname?.startsWith('/club')?pathname:'/club')+'?lang='+loc):guideSlug!==undefined?travelHref(loc,guideSlug):bookingPageHref(loc,currentService);
 const engineLanguageHref=(loc:TravelLocale)=>{const q=new URLSearchParams(hotelEngineContext||'');q.set('language',loc);return (hotelEngineId?'/travel/hotel/'+hotelEngineId:'/travel/search')+'?'+q.toString();};
 const exploreHref=travelHref(locale,'destinations');
 const helpHref=bookingSupport?(guideSlug!==undefined?bookingPageHref(locale)+`#${reservationSupportId}`:`#${reservationSupportId}`):'mailto:contact@bosphoras.com';
 const manageLabel=institutionalCopy[locale][0];
 const [desktopBookings,mobileBookings]=bookingNavLabels[locale];
 const helpLabel=bookingSupport?reservationSupportLabel(locale):label.support;
 const privateLabel=serviceNavigation?privateTravelLabels[locale]:label.private;
 const primaryServices=[
   {id:'hotels',title:hotelLabel,Icon:BedDouble,active:!onClub&&['hotels','villas','chalets'].includes(activeService)},
   {id:'flights',title:label.flights,Icon:PlaneTakeoff,active:activeService==='flights'},
 ];
 const privateClick=()=>{
   setMenuOpen(false);setLanguagesOpen(false);
   if(guideSlug!==undefined||hotelEngineContext!==undefined){router.push(bookingPageHref(locale,'jets'));return;}
   onPrivate?.();
   jump('travel-private-section');
 };
 const searchClick=()=>{
   setMenuOpen(false);setLanguagesOpen(false);
   if(guideSlug!==undefined||hotelEngineContext!==undefined){router.push(bookingPageHref(locale));return;}
   jump('private-travel-top');
 };
 useEffect(()=>{
   if(!menuOpen&&!languagesOpen)return;
   const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape'){setMenuOpen(false);setLanguagesOpen(false);}};
   window.addEventListener('keydown',onKey);
   return()=>window.removeEventListener('keydown',onKey);
 },[menuOpen,languagesOpen]);
 const languages=(
   <div className="grid max-h-[60vh] grid-cols-2 gap-1 overflow-y-auto p-2" role="group" aria-label={label.languages}>
    {travelLanguageInfo.filter(item=>!allowedLanguages||allowedLanguages.includes(item.code)).map(item=>(
      <Link href={languageHref(item.code)} key={item.code} lang={item.code} hrefLang={item.hreflang} prefetch={false}
       onClick={()=>{rememberTravelLanguage(item.code);setLanguagesOpen(false);setMenuOpen(false);setMenuLanguagesOpen(false);}}
       className={'flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-[#f5f8fa] '+
         (item.code===locale?'bg-[#FFF2F6] font-semibold text-[#9E0B43]':'text-[#26414f]')}>
       <span className="min-w-9 text-[10px] font-semibold tracking-wide text-[#8a9ba5]">{keyForLanguage(item.code)}</span>
       <span>{item.nativeName}</span>
      </Link>
    ))}
   </div>
 );
 return <>
  <header data-travel-chrome="top" lang={travelText(locale).hreflang} dir={locale==='ar'?'rtl':'ltr'} className="fixed inset-x-0 top-0 z-50 border-b border-[#e8e8e8] bg-white/95 backdrop-blur-md" aria-label={label.book}>
   <div className="container-editorial flex h-[66px] items-center justify-between gap-3 md:h-[74px] lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4 lg:font-sans lg:text-[#161616]">
    <Link href={bookingPageHref(locale)} className="inline-flex w-fit shrink-0 items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51] lg:justify-self-start" aria-label="Bosphoras">
      <AnimatedTravelLogo className="w-[155px] sm:w-[200px] lg:w-[155px] xl:w-[184px] 2xl:w-[210px]"/>
    </Link>
    <nav aria-label={label.book} className="hidden items-center justify-center gap-3 whitespace-nowrap lg:flex xl:gap-5">
      {serviceNavigation?primaryServices.map(({id,title,active})=>
        <a key={id} href={bookingPageHref(locale,id)} aria-current={active?'page':undefined}
          className={'relative inline-flex min-h-11 items-center text-[14px] font-medium tracking-[-0.015em] transition-colors hover:text-black '+(active?'text-[#141414] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[#BF0D51]':'text-[#565656]')}>{title}</a>
      ):<button type="button" onClick={searchClick} className="min-h-11 text-[14px] font-medium tracking-[-0.015em] text-[#161616] hover:text-[#9E0B43]">{label.search}</button>}
      <Link href={exploreHref} className="inline-flex min-h-11 items-center text-[14px] font-medium tracking-[-0.015em] text-[#565656] transition-colors hover:text-black">{label.destinations}</Link>
      <Link href={travelHref(locale,'bosalgo')} aria-current={guideSlug==='bosalgo'?'page':undefined} className="inline-flex min-h-11 items-center text-[14px] font-semibold tracking-[-0.015em] text-[#9E0B43] transition-colors hover:text-[#BF0D51]">BosAlgo™</Link>
      <Link href={clubPath(locale)} onClick={saveClubStay} aria-current={onClub?'page':undefined} className={'inline-flex min-h-11 items-center text-sm font-semibold '+(onClub?'border-b-2 border-[#BF0D51] text-[#BF0D51]':'text-[#183341]')}>Club</Link>
      {bookingSupport&&!isHotelEngine&&<a href={NUITEE_MANAGE_BOOKINGS_URL} aria-label={manageLabel} className="inline-flex min-h-11 items-center text-[14px] font-medium tracking-[-0.015em] text-[#565656] transition-colors hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51]">{desktopBookings}</a>}
      {!additionalBookingServicesPaused&&<button type="button" onClick={privateClick} className="min-h-11 text-[14px] font-medium tracking-[-0.015em] text-[#565656] hover:text-black">{privateLabel}</button>}
    </nav>
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:justify-self-end lg:gap-2.5">
     <div className={isHotelEngine?'relative lg:order-first':'relative hidden sm:block lg:order-first'}>
      <button type="button" aria-expanded={languagesOpen} aria-label={label.languages+' — '+keyForLanguage(locale)} aria-controls="bosphoras-travel-languages"
        onClick={()=>{setLanguagesOpen(v=>!v);setMenuOpen(false);}}
        className="flex min-h-11 items-center gap-1.5 rounded-lg border border-[#e4eaee] px-2.5 text-sm font-medium text-[#26414f] transition-colors hover:border-[#BF0D51] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51] sm:px-3 lg:gap-2 lg:rounded-full lg:border-transparent lg:px-2.5 lg:text-[#161616] lg:hover:border-transparent lg:hover:bg-[#f4f4f4]">
       <Globe2 size={20} strokeWidth={1.65} className="text-[#BF0D51] lg:text-[#161616]" aria-hidden="true"/><span className="text-[13px] font-medium tracking-[0.035em]">{keyForLanguage(locale)}</span><ChevronDown size={14} className="hidden sm:block lg:hidden" aria-hidden="true"/>
      </button>
      {languagesOpen&&<div id="bosphoras-travel-languages" className={'absolute top-[calc(100%+8px)] z-[60] w-[325px] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-[#e6e6e6] bg-white shadow-[0_18px_45px_rgba(0,0,0,0.1)] '+(isHotelEngine?' max-sm:fixed max-sm:inset-x-3 max-sm:top-[66px] max-sm:w-auto ': '')+(locale==='ar'?'left-0':'right-0')}>{languages}</div>}
     </div>
     <a href={helpHref} aria-label={helpLabel} title={helpLabel} className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#161616] transition-colors hover:bg-[#f4f4f4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51] lg:flex"><Headphones size={20} strokeWidth={1.65} aria-hidden="true"/></a>
     <span aria-hidden="true" className="hidden h-6 w-px bg-[#e6e6e6] lg:block"/>
     {hotelEngineContext!==undefined?<>
     <a href={loginHref || getNuiteeMemberHref(locale) || undefined} aria-label={loginHref?memberAction.login:memberLabels[locale]} title={loginHref?memberAction.login:memberLabels[locale]}
       className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold text-[#203b4c] transition-colors hover:bg-[#FFF2F6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51] md:border md:border-[#e4eaee] md:px-3 lg:rounded-full lg:border-[#dedede] lg:px-3 lg:font-medium lg:text-[#161616] lg:hover:border-[#b5b5b5] lg:hover:bg-[#f8f8f8] xl:px-4">
       <UserRound size={19} strokeWidth={1.65} className="shrink-0 text-[#BF0D51] lg:text-[#161616]" aria-hidden="true"/>
       <span className="hidden whitespace-nowrap md:inline lg:hidden 2xl:inline">{loginHref?memberAction.login:memberLabels[locale]}</span>
     </a>
     {registerHref&&<a href={registerHref} className="hidden min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-[#161616] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#373737] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0D51] xl:inline-flex">{memberAction.register}</a>}
     </>:<>
     <details className="relative"><summary aria-label={memberLabels[locale]} className="flex h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-full border border-[#e4eaee] px-3 focus-visible:outline-[#BF0D51]"><UserRound size={20} aria-hidden="true"/></summary>
      <div className="absolute end-0 top-full z-[70] mt-2 min-w-[220px] rounded-xl border bg-white p-2 shadow-lg">
       <Link href={accountPath} onClick={saveClubStay} className="flex min-h-11 items-center rounded-lg px-3 font-semibold text-[#BF0D51]">Club</Link>
       <a href={NUITEE_MANAGE_BOOKINGS_URL} className="flex min-h-11 items-center px-3 text-sm">{manageLabel}</a>
       <a href={loginHref||getNuiteeMemberHref(locale)||undefined} className="flex min-h-11 items-center px-3 text-sm">{memberLabels[locale]}</a>
       {registerHref&&<a href={registerHref} className="flex min-h-11 items-center px-3 text-sm">{memberAction.register}</a>}
       <a href={helpHref} className="flex min-h-11 items-center px-3 text-sm">{helpLabel}</a>
      </div></details>
     </>}
     {!isHotelEngine&&<button type="button" onClick={()=>{setMenuOpen(v=>!v);setLanguagesOpen(false);setMenuLanguagesOpen(false);}} aria-expanded={menuOpen} aria-controls="bosphoras-travel-mobile-menu" aria-label={menuOpen?label.close:label.menu}
      className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#203b4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51] lg:hidden">
      {menuOpen?<X size={24}/>:<Menu size={24}/>}
     </button>}
    </div>
   </div>
   {!isHotelEngine&&menuOpen&&<div id="bosphoras-travel-mobile-menu" className="max-h-[calc(100dvh-130px)] overflow-y-auto border-t border-[#e4ebef] bg-white px-5 pb-5 pt-3 lg:hidden">
    <div className="mx-auto max-w-xl">
     {serviceNavigation?primaryServices.map(({id,title,Icon,active})=>
       <a key={id} href={bookingPageHref(locale,id)} aria-current={active?'page':undefined}
         className="flex min-h-12 items-center gap-3 border-b border-[#e8edef] py-2 text-sm font-semibold"><Icon size={19} aria-hidden="true" className="text-[#175d74]"/>{title}</a>
     ):<button type="button" onClick={searchClick} className="flex min-h-12 w-full items-center gap-3 border-b border-[#e8edef] py-2 text-start text-sm font-medium"><Search size={19} className="text-[#BF0D51]"/>{label.search}</button>}
     <Link href={clubPath(locale)} onClick={()=>{saveClubStay();setMenuOpen(false);}} aria-current={onClub?'page':undefined} className="flex min-h-12 items-center gap-3 border-b py-2 text-sm font-semibold text-[#BF0D51]"><UserRound size={19}/>Club</Link>
     <Link href={exploreHref} onClick={()=>setMenuOpen(false)} className="flex min-h-12 items-center gap-3 border-b border-[#e8edef] py-2 text-sm font-medium"><Compass size={19} className="text-[#BF0D51]"/>{label.destinations}</Link>
     <Link href={travelHref(locale,'bosalgo')} onClick={()=>setMenuOpen(false)} aria-current={guideSlug==='bosalgo'?'page':undefined} className="flex min-h-12 items-center gap-3 border-b border-[#e8edef] py-2 text-sm font-semibold text-[#9E0B43]"><Cpu size={19} className="text-[#BF0D51]" aria-hidden="true"/>BosAlgo™</Link>
     {!additionalBookingServicesPaused&&<button type="button" onClick={privateClick} className="flex min-h-12 w-full items-center gap-3 border-b border-[#e8edef] py-2 text-start text-sm font-medium"><Plane size={19} className="text-[#BF0D51]"/>{privateLabel}</button>}
     {bookingSupport&&<a href={NUITEE_MANAGE_BOOKINGS_URL} onClick={()=>setMenuOpen(false)} className="flex min-h-12 items-center gap-3 border-b border-[#e8edef] py-2 text-sm font-semibold"><CalendarCheck size={19} className="text-[#BF0D51]" aria-hidden="true"/>{manageLabel}</a>}
     <a href={helpHref} onClick={()=>setMenuOpen(false)} className="flex min-h-12 items-center gap-3 py-2 text-sm font-medium"><Headphones size={19} className="text-[#BF0D51]"/>{helpLabel}</a>
     <button type="button" aria-expanded={menuLanguagesOpen} aria-controls="bosphoras-travel-menu-languages"
        onClick={()=>setMenuLanguagesOpen(v=>!v)}
        className="mt-3 flex min-h-12 w-full items-center gap-3 border-t border-[#e8edef] py-2 text-start text-sm font-medium text-[#26414f]">
        <Globe2 size={19} className="text-[#BF0D51]" aria-hidden="true"/>
        <span>{label.languages}</span>
        <span className="ms-auto rounded-md bg-[#FFF2F6] px-2 py-1 text-xs font-semibold text-[#9E0B43]">{keyForLanguage(locale)}</span>
        <ChevronDown size={16} className={menuLanguagesOpen?'rotate-180':''} aria-hidden="true"/>
      </button>
      {menuLanguagesOpen&&<div id="bosphoras-travel-menu-languages" className="mt-1 rounded-lg border border-[#e8edef] bg-[#fafcfd]">{languages}</div>}
    </div>
   </div>}
  </header>
  <nav data-travel-chrome="bottom" lang={travelText(locale).hreflang} dir={locale==='ar'?'rtl':'ltr'} aria-label={label.menu}
   className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e0e7ed] bg-white/95 shadow-[0_-4px_30px_rgba(20,49,70,0.06)] backdrop-blur-md lg:hidden"
   style={{paddingBottom:'max(env(safe-area-inset-bottom), 5px)'}}>
   {isHotelEngine?<div className="mx-auto grid max-w-[550px] grid-cols-5 gap-0">
    <a href={bookingPageHref(locale,'hotels')} className="flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 text-[#BF0D51]" aria-current="page"><BedDouble size={22} strokeWidth={1.8}/><span className="text-[11px] font-semibold">{hotelLabel}</span></a>
    <a href={bookingPageHref(locale,'flights')} className="flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 text-[#526878]"><PlaneTakeoff size={22} strokeWidth={1.75}/><span className="text-[11px] font-medium">{label.flights}</span></a>
    <Link href={exploreHref} className="flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 text-[#526878]"><Compass size={22} strokeWidth={1.75}/><span className="text-[11px] font-medium">{label.explore}</span></Link>
    <Link href={travelHref(locale,'bosalgo')} className="flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 text-[#526878]"><Cpu size={22} strokeWidth={1.75}/><span className="text-[11px] font-medium">BosAlgo™</span></Link>
    <Link href={clubPath(locale)} onClick={saveClubStay} className="flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 text-[#9E0B43]"><UserRound size={22}/><span className="text-[11px] font-semibold">Club</span></Link>
   </div>:<div className={'mx-auto grid max-w-[550px] gap-0 '+(hotelEngineContext!==undefined?(additionalBookingServicesPaused?(bookingSupport?'grid-cols-5':'grid-cols-4'):(bookingSupport?'grid-cols-6':'grid-cols-5')):(additionalBookingServicesPaused?(bookingSupport?'grid-cols-4':'grid-cols-3'):(bookingSupport?'grid-cols-5':'grid-cols-4')))}>
    <button type="button" onClick={searchClick} className="flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 text-[#BF0D51]" aria-label={label.search}><Search size={22} strokeWidth={1.9}/><span className="text-[11px] font-semibold">{label.search}</span></button>
    <Link href={clubPath(locale)} onClick={saveClubStay} aria-current={onClub?'page':undefined} className={'flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 '+(onClub?'text-[#BF0D51]':'text-[#526878]')}><UserRound size={22}/><span className="text-[11px] font-semibold">Club</span></Link>
    {hotelEngineContext!==undefined&&<Link href={exploreHref} className="flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 text-[#526878]"><Compass size={22} strokeWidth={1.75}/><span className="text-[11px] font-medium">{label.explore}</span></Link>}
    {!additionalBookingServicesPaused&&<button type="button" onClick={privateClick} className="flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 text-[#526878]" aria-label={label.private}><Plane size={22} strokeWidth={1.75}/><span className="text-[11px] font-medium">{label.private}</span></button>}
    {bookingSupport&&<a href={NUITEE_MANAGE_BOOKINGS_URL} aria-label={manageLabel} className="flex min-h-[62px] min-w-0 flex-col items-center justify-center gap-1 px-1 text-[#526878] transition-colors hover:text-[#BF0D51] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51]"><CalendarCheck size={22} strokeWidth={1.75} aria-hidden="true"/><span className="max-w-full break-words text-center text-[11px] font-medium leading-tight">{mobileBookings}</span></a>}
    <button type="button" onClick={()=>{setMenuOpen(v=>!v);setLanguagesOpen(false);setMenuLanguagesOpen(false);}} className="flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 text-[#526878]" aria-label={label.menu}><Menu size={22} strokeWidth={1.75}/><span className="text-[11px] font-medium">{label.menu}</span></button>
   </div>}
  </nav>
 </>;
}

export function BosphorasTravelFooter({locale,bookingSupport=additionalBookingServicesPaused}:{locale:TravelLocale;bookingSupport?:boolean}){
 const t=labels[locale];
 const info=travelLanguageInfo.find(item=>item.code===locale)!;
 const home=bookingPageHref(locale);
 const [manageLabel,brandHeading,bookingHeading,supportHeading,infoHeading,modelLabel,benefitsLabel,supportLabel,changesLabel,bookingTermsLabel]=institutionalCopy[locale];
 const supportHref=bookingSupport?`#${reservationSupportId}`:'mailto:contact@bosphoras.com';
 const linkClass='flex min-h-10 items-center text-sm text-[#576b77] transition-colors hover:text-[#BF0D51]';
 const privacy=locale==='fr'?'/confidentialite':locale==='ru'?'/ru/politika-konfidentsialnosti':locale==='ar'?'/ar/privacy-policy':'/en/privacy-policy';
 const legal=locale==='fr'?'/mentions-legales':locale==='ru'?'/ru/pravovaya-informatsiya':locale==='ar'?'/ar/legal-notice':'/en/legal-notice';
 const terms=locale==='fr'?'/cgu':locale==='ru'?'/ru/usloviya-ispolzovaniya':locale==='ar'?'/ar/terms-of-use':'/en/terms-of-use';
 const legalIsEnglish= !['fr','ru','ar'].includes(locale);
 const legalCode=legalIsEnglish?'en':locale;
 const seoLabels:Record<TravelLocale,{collections:string;popular:string}>={
  fr:{collections:'Nos univers',popular:'Destinations populaires'},
  en:{collections:'Our collections',popular:'Popular destinations'},
  ru:{collections:'Наши услуги',popular:'Популярные направления'},
  ar:{collections:'خدماتنا',popular:'وجهات مميزة'},
  de:{collections:'Unsere Reisewelten',popular:'Beliebte Reiseziele'},
  tr:{collections:'Hizmetlerimiz',popular:'Popüler destinasyonlar'},
  es:{collections:'Nuestras colecciones',popular:'Destinos populares'},
  zh:{collections:'旅行服务',popular:'热门目的地'},
  pt:{collections:'Nossos serviços',popular:'Destinos populares'},
  it:{collections:'Le nostre collezioni',popular:'Destinazioni popolari'}
 };
 const serviceCategories=['hotels','villas','chalets','yachts','helicopters','private-jets'] as const;
 const featuredSeoPages=[
   {category:'hotels',slug:'istanbul',city:'Istanbul'},
   {category:'villas',slug:'bodrum',city:'Bodrum'},
   {category:'chalets',slug:'courchevel-1850',city:'Courchevel 1850'},
   {category:'yachts',slug:'istanbul',city:'Istanbul'},
   {category:'helicopters',slug:'saint-tropez',city:'Saint-Tropez'},
   {category:'private-jets',slug:'dubai',city:'Dubai'}
 ] as const;
 const destinationGuides=[
   ['istanbul','Istanbul'],['bodrum','Bodrum'],['paris','Paris'],['dubai','Dubai'],['maldives','Maldives'],['saint-tropez','Saint-Tropez'],
 ];
 return (
  <footer lang={travelText(locale).hreflang} dir={locale==='ar'?'rtl':'ltr'} className="border-t border-[#e2e9ee] bg-[#f5f8fa] text-[#244252] pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-0" aria-label={t.footer}>
   <div className="container-editorial py-12 md:py-14">
    <TravelNewsletter locale={locale} privacyHref={privacy}/>
    {bookingSupport&&<NuiteeBookingSupport locale={locale}/>}
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#e0e8ec] pb-6">
      <Link href={home} className="inline-flex items-center gap-2" aria-label="Bosphoras"><Image src="/images/brand/logo-bosphoras-travel.png" width={452} height={78} alt="Bosphoras" unoptimized className="h-auto w-[210px] max-w-full shrink-0 object-contain"/></Link>
      <p className="max-w-[340px] text-sm leading-6 text-[#607684]">{info.slogan}</p>
    </div>
    <nav aria-label={t.footer} className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4 md:gap-8">
     <div className="min-w-0">
      <h2 className="text-sm font-bold text-[#203b4d]">{brandHeading}</h2>
      <div className="mt-2">
       <Link className={linkClass} href={travelHref(locale,'why-bosphoras')}>{whyTravelCopy[locale][0]}</Link>
       <Link className={linkClass} href={home+'#travel-trust-benefits'}>{benefitsLabel}</Link>
       <Link className={linkClass} href={travelHref(locale,'bosalgo')}>Bosphoras BosAlgo™</Link>
       <Link className={linkClass} href={travelHref(locale,'destinations')}>{t.destinations}</Link>
       <a className={linkClass} href="mailto:contact@bosphoras.com">{t.contact}</a>
      </div>
     </div>
     <div className="min-w-0">
      <h2 className="text-sm font-bold text-[#203b4d]">{bookingHeading}</h2>
      <div className="mt-2">
       <Link className={linkClass} href={bookingPageHref(locale,'hotels')}>{additionalBookingServicesPaused?hotelBookingLabels[locale]:t.stays}</Link>
       <Link className={linkClass} href={'/club?lang='+locale}>Bosphoras Club</Link>
       <Link className={linkClass} href={bookingPageHref(locale,'flights')}>{t.flights}</Link>
       {bookingSupport&&<a className={linkClass} href={NUITEE_MANAGE_BOOKINGS_URL}>{manageLabel}</a>}
       <a className={linkClass} href={getNuiteeMemberHref(locale) || undefined}>{memberLabels[locale]}</a>
       {!additionalBookingServicesPaused&&<><Link className={linkClass} href={bookingPageHref(locale,'cars')}>{t.cars}</Link><Link className={linkClass} href={bookingPageHref(locale,'activities')}>{t.activities}</Link><Link className={linkClass} href={bookingPageHref(locale,'jets')}>{t.private} · {t.privateDesc}</Link></>}
      </div>
     </div>
     <div className="min-w-0">
      <h2 className="text-sm font-bold text-[#203b4d]">{supportHeading}</h2>
      <div className="mt-2">
       <a className={linkClass} href={supportHref}>{bookingSupport?supportLabel:t.support}</a>
       {bookingSupport&&<a className={linkClass} href={supportHref}>{changesLabel}</a>}
       <a className={linkClass} href="mailto:contact@bosphoras.com">{t.contact}</a>
       {!bookingSupport&&<p className="text-xs leading-5 text-[#768b96]">{t.partnerInfo}</p>}
      </div>
     </div>
     <div className="min-w-0">
      <h2 className="text-sm font-bold text-[#203b4d]">{infoHeading}</h2>
      <div className="mt-2">
       <Link className={linkClass} href={legal} lang={legalCode} target="_blank" rel="noopener noreferrer">{t.legal}{legalIsEnglish?' (EN)':''}</Link>
       <Link className={linkClass} href={privacy} lang={legalCode} target="_blank" rel="noopener noreferrer">{t.privacy}{legalIsEnglish?' (EN)':''}</Link>
       <button type="button" className={`${linkClass} text-start`} onClick={()=>window.dispatchEvent(new Event('bosphoras:open-consent'))}>{({fr:'Préférences cookies',en:'Cookie preferences',ru:'Настройки cookie',ar:'تفضيلات ملفات تعريف الارتباط',de:'Cookie-Einstellungen',tr:'Çerez tercihleri',es:'Preferencias de cookies',zh:'Cookie 偏好设置',pt:'Preferências de cookies',it:'Preferenze cookie'} as Record<TravelLocale,string>)[locale]}</button>
       <Link className={linkClass} href={terms} lang={legalCode} target="_blank" rel="noopener noreferrer">{t.terms}{legalIsEnglish?' (EN)':''}</Link>
       {bookingSupport&&<a className={linkClass} href={supportHref}>{bookingTermsLabel}</a>}
       <Link className={linkClass} href={travelHref((['fr','en','ru','ar'] as string[]).includes(locale)?locale:'en','credits')} lang={(['fr','en','ru','ar'] as string[]).includes(locale)?locale:'en'}>
        {locale==='fr'?'Crédits photos':locale==='ru'?'Авторы фотографий':locale==='ar'?'حقوق الصور':locale==='de'?'Bildnachweise':locale==='tr'?'Fotoğraf kredileri':locale==='es'?'Créditos de fotos':locale==='zh'?'图片来源':locale==='pt'?'Créditos das fotos':locale==='it'?'Crediti fotografici':'Photo credits'}
       </Link>
       <a className={linkClass} href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer" lang="en">Rates By Exchange Rate API</a>
      </div>
     </div>
    </nav>
     <nav aria-label={seoLabels[locale].collections} className="mt-9 grid gap-7 border-t border-[#e0e8ec] pt-8 md:grid-cols-2">
       {!additionalBookingServicesPaused&&<div>
         <h2 className="text-sm font-semibold text-[#203b4d]">{seoLabels[locale].collections}</h2>
         <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
           {serviceCategories.map(category=><Link key={category} href={travelHref(locale,category)} className={linkClass}>
             {travelKeywordTitles[category][locale]}
           </Link>)}
         </div>
       </div>}
       <div>
         <h2 className="text-sm font-semibold text-[#203b4d]">{seoLabels[locale].popular}</h2>
         <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
           {(bookingSupport||additionalBookingServicesPaused)?destinationGuides.map(([slug,name])=><Link key={slug} href={travelHref(locale,'destinations/'+slug)} className={linkClass}>{name}</Link>):featuredSeoPages.map(({category,slug,city})=><Link key={category+slug} href={travelHref(locale,category+'/'+slug)} className={linkClass}>
             {travelKeywordTitles[category][locale]} · {city}
           </Link>)}
         </div>
       </div>
     </nav>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#e0e8ec] pt-6 text-xs text-[#718591]">
     <span>© {new Date().getFullYear()} BOSPHORAS</span>
     {!bookingSupport&&<span>{t.partner}</span>}
     <Link className="inline-flex items-center gap-1 text-[#476576] hover:text-[#BF0D51]" href={home}>{t.search}<ArrowRight size={13}/></Link>
    </div>
   </div>
  </footer>
 );
}


/** Consistent travel-app chrome for destination pages; availability of individual guide
 * translations is determined by the server and passed in allowedLanguages. */
export function BosphorasTravelGuideHeader({locale,slug,allowedLanguages,activeService='hotels'}:{
 locale:TravelLocale;slug:string;allowedLanguages:TravelLocale[];activeService?:string;
}){
 return <>
   <BosphorasTravelHeader locale={locale} activeService={activeService} guideSlug={slug} allowedLanguages={allowedLanguages} serviceNavigation={additionalBookingServicesPaused}/>
   <div aria-hidden="true" className="h-[66px] md:h-[74px]"/>
 </>;
}

