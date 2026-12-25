import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {ClubStayReturn} from '@/components/travel/ClubStayReturn';
import {clubTravelWords} from '@/components/travel/clubTravelWords';
import {clubAccountCopy} from './accountCopy';
import metal from './ClubMetalCard.module.css';
import { clubPrice, formatClubPrice } from './pricing';
import {clubCheckoutEnabled} from '@/lib/club/stripe';
import ClubShell,{resolveClubLocale} from './ClubShell';
import {clubCopy,clubHref} from './copy';
import {clubPricingLabels} from './pricingLabels';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
 title: 'Bosphoras Club™ | Voyagez plus. Dépensez moins.',
 description: 'Découvrez le programme annuel Bosphoras Club.',
 robots: {index:false,follow:false},
};

const primary='inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#BF0D51] px-6 py-3 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0D51] disabled:cursor-not-allowed';
const secondary='inline-flex min-h-12 items-center justify-center rounded-xl border border-[#dde6eb] bg-white px-6 py-3 text-sm font-semibold text-[#172c3c] hover:bg-[#FFF2F6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51]';

export default async function ClubPage({searchParams}:{searchParams?:{lang?:string|string[]}}){
 const locale=resolveClubLocale(searchParams?.lang);
 const t=clubCopy[locale];
 const faq=[[t.q2,t.a2],[t.q4,t.a4]];
 const w=clubTravelWords[locale];
 const price=await clubPrice();
 const priceLabel=formatClubPrice(price,locale);
 const pricingLabels=clubPricingLabels(locale);
 const taxLabel=pricingLabels[price.taxBehavior];
 const checkoutEnabled=await clubCheckoutEnabled(price);
 return <ClubShell locale={locale}><main data-preserve-editorial className="bg-white text-[#172c3c]">
  <section className="bg-[#FAF8F9]">
   <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 pb-8 pt-7 sm:px-8 md:grid-cols-[1fr_1fr] md:gap-12 md:py-12 lg:gap-16">
    <div>
      <h1 className="text-3xl font-bold leading-tight tracking-[-0.035em] sm:text-5xl">Bosphoras Club™</h1>
      <p className="mt-4 text-[clamp(29px,7vw,49px)] font-bold leading-[1.12] tracking-[-0.04em]">{w[4]}</p>
      <p className="mt-4 max-w-xl text-base leading-7 text-[#536575] md:text-lg">{t.sameConditions}</p>
      <div className="mt-5 flex items-baseline gap-2"><span className="text-3xl font-bold tabular-nums">{priceLabel}</span><span className="text-sm text-[#637782]">{taxLabel} {t.year}</span></div>
      <p className="mt-1 text-sm text-[#637782]">{t.renewal}</p>
      {price.taxBehavior==='exclusive'&&<p className="mt-1 text-xs text-[#637782]">{pricingLabels.taxNote}</p>}
      {price.localEquivalent&&<p className="mt-1 text-xs text-[#637782]">{pricingLabels.estimate}: {formatClubPrice(price.localEquivalent,locale)}</p>}
      <div className="mt-5 grid gap-2 sm:flex">{checkoutEnabled?<Link href={clubHref("/club/dashboard",locale)} className={primary}>{t.join} <ArrowRight size={17} aria-hidden="true"/></Link>:<ClubStayReturn locale={locale} label={clubAccountCopy[locale].search} className={primary}/>}<Link href={clubHref("/club/dashboard",locale)} className={secondary}>{clubAccountCopy[locale].signIn}</Link>{checkoutEnabled?<Link href={clubHref("/club/activate",locale)} className={secondary}>{t.activate}</Link>:<a href="mailto:contact@bosphoras.com" className={secondary}>{w[7]}</a>}</div>
      {!checkoutEnabled&&<p className="mt-3 text-xs leading-5 text-[#637782]">{w[3]}</p>}
    </div>
    <div className={metal.stage}>
      <div className={metal.card} dir="ltr" aria-label={t.cardAlt}>
        <div className={metal.grain} aria-hidden="true"/>
        <div className={metal.reflection} aria-hidden="true"/>
        <div className={metal.edge} aria-hidden="true"/>
        <svg aria-hidden="true" className={metal.engraving} viewBox="0 0 500 315" fill="none">
          <g opacity=".65">
            {Array.from({length:9},(_,i)=><ellipse key={i} cx="425" cy="142" rx={72+i*12} ry={105+i*14} transform="rotate(-38 425 142)" stroke="currentColor" strokeWidth=".55"/>)}
          </g>
        </svg>
        <div className={metal.brand}>BOSPHORAS<span className={metal.trademark}>™</span><span className={metal.club}>CLUB</span></div>
        <span className={metal.mark} aria-hidden="true"/>
        <div className={metal.bottom}><div><span className={metal.status}>PRIVATE MEMBER</span></div><div className={metal.symbol} aria-hidden="true">B</div></div>
      </div>
      <p className={metal.caption}>{t.cardCaption}</p>
    </div>
   </div>
  </section>
  <section className="mx-auto max-w-5xl px-5 pb-10 sm:px-8 md:pb-14">
   <h2 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl">{t.faq}</h2>
   {faq.map(([q,a])=><details key={q} className="group border-b border-[#e2e9ee] py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold sm:text-base">{q}<ChevronDown size={19} className="shrink-0 text-[#637782] transition-transform group-open:rotate-180" aria-hidden="true"/></summary><p className="mt-3 max-w-3xl text-sm leading-6 text-[#637782]">{a}</p></details>)}
  </section>
  <p className="mx-auto max-w-5xl px-5 pb-8 text-xs leading-5 text-[#637782]">{t.terms}</p>
 </main></ClubShell>;
}
