import Link from 'next/link';
import type {Metadata} from 'next';
import {ShieldCheck, MailCheck, Headphones, Globe2, ArrowRight, Cpu} from 'lucide-react';
import {travelHref, travelLanguageInfo, travelText, type TravelLocale} from '@/lib/travel/i18n';
import {bookingCollectionPath} from '@/lib/travel/collectionPresentation';
import {BosphorasTravelGuideHeader,BosphorasTravelFooter} from './BosphorasTravelChrome';
import {whyTravelCopy} from './whyTravelCopy';
import {TravelTrustHelp} from './TravelTrust';

export function whyBosphorasMetadata(locale:TravelLocale):Metadata{
 const c=whyTravelCopy[locale], origin='https://www.bosphoras.com', canonical=origin+travelHref(locale,'why-bosphoras');
 const title=c[0]+' | Bosphoras Travel';
 return {title,description:c[2],alternates:{canonical,languages:Object.fromEntries(travelLanguageInfo.map(l=>[l.hreflang,origin+travelHref(l.code,'why-bosphoras')]))},openGraph:{title,description:c[2],url:canonical,type:'website'},robots:{index:true,follow:true}};
}
export function WhyBosphorasPage({locale}:{locale:TravelLocale}){
 const c=whyTravelCopy[locale], href=bookingCollectionPath(locale)+'?service=hotels', icons=[ShieldCheck,MailCheck,Headphones,Globe2];
 return <div lang={travelText(locale).hreflang} dir={locale==='ar'?'rtl':'ltr'} className="min-h-screen bg-white text-[#203b4d]">
 <BosphorasTravelGuideHeader locale={locale} slug="why-bosphoras" allowedLanguages={travelLanguageInfo.map(l=>l.code)}/>
 <main><section className="bg-[#0b1421] text-white"><div className="container-editorial py-14 md:py-24"><p className="text-sm font-semibold tracking-widest text-[#ff91ba]">BOSPHORAS / TRAVEL</p><h1 className="mt-4 text-4xl font-bold md:text-6xl">{c[0]}</h1><h2 className="mt-4 text-2xl font-semibold md:text-4xl">{c[1]}</h2><p className="mt-4 max-w-2xl leading-7 text-slate-300">{c[2]}</p><Link href={href} className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#BF0D51] px-6 py-3 font-semibold text-white">{c[19]}<ArrowRight size={18}/></Link></div></section>
 <section className="container-editorial grid grid-cols-2 gap-3 py-8 md:grid-cols-4 md:gap-5 md:py-12">{icons.map((Icon,i)=><article key={i} className="rounded-2xl border border-[#eadfe5] p-4 md:p-6"><Icon size={28} className="text-[#BF0D51]"/><h2 className="mt-3 text-base font-bold">{c[3+i*2]}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{c[4+i*2]}</p></article>)}</section>
 <section className="container-editorial grid gap-4 pb-10 md:grid-cols-2">{[11,13,15,17].map(i=><article key={i} className="rounded-2xl border border-[#eadfe5] bg-[#faf8f9] p-6 md:p-8"><h2 className="text-xl font-bold">{c[i]}</h2><p className="mt-3 leading-7 text-slate-600">{c[i+1]}</p>{i===13&&<Link href={travelHref(locale,'bosalgo')} className="mt-4 inline-flex items-center gap-2 font-semibold text-[#9e0b43]"><Cpu size={17}/>BosAlgo™<ArrowRight size={15}/></Link>}{i===15&&<a href="https://booking.bosphoras.com/manage-bookings" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#9e0b43]">booking.bosphoras.com<ArrowRight size={15}/></a>}</article>)}</section>
 <TravelTrustHelp locale={locale}/><section className="bg-[#fff5f8] py-12 text-center"><Link href={href} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#BF0D51] px-6 py-3 font-semibold text-white">{c[19]}<ArrowRight size={18}/></Link></section>
 </main><BosphorasTravelFooter locale={locale}/></div>;
}
