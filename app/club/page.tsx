import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BedDouble, CalendarDays, Check, ChevronDown, ShieldCheck, Wallet } from 'lucide-react';
import ClubSavings from './ClubSavings';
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
 const faq=[[t.q1,t.a1],[t.q2,t.a2],[t.q3,t.a3],[t.q4,t.a4],[t.q5,t.a5]];
 const price=await clubPrice();
 const priceLabel=formatClubPrice(price,locale);
 const pricingLabels=clubPricingLabels(locale);
 const taxLabel=pricingLabels[price.taxBehavior];
 const displayedPrice=priceLabel+' '+taxLabel;
 const checkoutEnabled=await clubCheckoutEnabled(price);
 const money=(amount:number)=>formatClubPrice({currency:price.currency,amount},locale);
 const unit=price.amount>=1000?1000:100;
 const example=Math.max(unit,Math.ceil(price.amount*4/unit)*unit);
 const discount=example/10;
 const benefits=[
  {Icon:BedDouble,title:t.benefit1,description:t.benefit1Desc},
  {Icon:CalendarDays,title:t.benefit2,description:t.benefit2Desc},
  {Icon:Wallet,title:t.benefit3,description:t.benefit3Desc},
 ];
 return <ClubShell locale={locale}><main data-preserve-editorial className="bg-white text-[#172c3c]">
  <section className="bg-[#FAF8F9]">
   <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 pb-8 pt-7 sm:px-8 md:grid-cols-[1fr_1fr] md:gap-12 md:py-12 lg:gap-16">
    <div>
      <h1 className="text-3xl font-bold leading-tight tracking-[-0.035em] sm:text-5xl">Bosphoras Club™</h1>
      <p className="mt-4 text-[clamp(29px,7vw,49px)] font-bold leading-[1.12] tracking-[-0.04em]">{t.headline}<br/><span className="text-[#BF0D51]">{t.discountHeadline}</span></p>
      <p className="mt-4 max-w-xl text-base leading-7 text-[#536575] md:text-lg">{t.intro}</p>
      <div className="mt-5 flex items-baseline gap-2"><span className="text-3xl font-bold tabular-nums">{priceLabel}</span><span className="text-sm text-[#637782]">{taxLabel} {t.year}</span></div>
      <p className="mt-1 text-sm text-[#637782]">{t.renewal}</p>
      {price.taxBehavior==='exclusive'&&<p className="mt-1 text-xs text-[#637782]">{pricingLabels.taxNote}</p>}
      {price.localEquivalent&&<p className="mt-1 text-xs text-[#637782]">{pricingLabels.estimate}: {formatClubPrice(price.localEquivalent,locale)}</p>}
      <div className="mt-5 grid gap-2 sm:flex">{checkoutEnabled?<Link href={clubHref("/club/dashboard",locale)} className={primary}>{t.join} <ArrowRight size={17} aria-hidden="true"/></Link>:<button disabled className={primary}>{t.join} <ArrowRight size={17} aria-hidden="true"/></button>}<Link href={clubHref("/club/activate",locale)} className={secondary}>{t.activate}</Link></div>
      {!checkoutEnabled&&<p className="mt-3 text-xs leading-5 text-[#637782]">{t.preview}</p>}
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
  <section className="border-b border-[#e2e9ee]">
   <div className="mx-auto grid max-w-7xl gap-4 px-5 py-6 sm:px-8 md:grid-cols-3 md:gap-6">
    {benefits.map(({Icon,title,description})=><div key={title} className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFF2F6] text-[#BF0D51]"><Icon size={21} strokeWidth={1.7} aria-hidden="true"/></div><div><p className="text-sm font-bold">{title}</p><p className="mt-1 text-sm leading-5 text-[#637782]">{description}</p></div></div>)}
   </div>
  </section>
  <section className="mx-auto grid max-w-7xl items-center gap-6 px-5 py-10 sm:px-8 md:grid-cols-[1fr_1fr] md:gap-12 md:py-16">
   <div>
    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.sameHotel}<br/>{t.lowerPrice}</h2>
    <p className="mt-4 max-w-xl text-base leading-7 text-[#536575]">{t.noInflation}</p>
    <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#172c3c]"><ShieldCheck size={19} className="shrink-0 text-[#BF0D51]" aria-hidden="true"/>{t.sameConditions}</div>
   </div>
   <div className="overflow-hidden rounded-2xl border border-[#e2e9ee] bg-white shadow-[0_18px_55px_rgba(20,49,70,0.08)]">
    <div className="flex items-center gap-3 border-b border-[#e2e9ee] p-4 sm:p-5"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FAF8F9] text-[#BF0D51]"><BedDouble size={22} aria-hidden="true"/></div><div><p className="text-sm font-bold">{t.nextStay}</p><p className="text-xs text-[#637782]">{t.example}</p></div></div>
    <div className="space-y-3 p-4 sm:p-5">
     <div className="flex items-baseline justify-between gap-3"><span className="text-sm text-[#536575]">{t.publicPrice}</span><strong className="text-xl tabular-nums">{money(example)}</strong></div>
     <div className="flex items-baseline justify-between gap-3"><span className="text-sm font-semibold text-[#BF0D51]">{t.discount}</span><strong className="text-[#BF0D51]">−{money(discount)}</strong></div>
     <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF2F6] p-4"><span className="text-sm font-semibold">{t.memberPrice}</span><span className="text-3xl font-bold tabular-nums text-[#BF0D51]">{money(example-discount)}</span></div>
    </div>
   </div>
  </section>
  <ClubSavings amount={price.amount} currency={price.currency} locale={locale} taxNote={price.taxBehavior==='exclusive'?pricingLabels.taxNote:undefined}/>
  <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
   <h2 className="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">{t.compare}</h2>
   <div className="overflow-hidden rounded-2xl border border-[#e2e9ee]">
    <table className="w-full table-fixed text-start text-xs sm:text-sm">
     <thead><tr className="bg-[#FAF8F9]"><th className="w-[46%] p-3 sm:p-5">{t.advantages}</th><th className="p-3 text-center sm:p-5">{t.standard}</th><th className="bg-[#FFF2F6] p-3 text-center text-[#BF0D51] sm:p-5">Club</th></tr></thead>
     <tbody>{[[t.booking,true,true],[t.account,true,true],[t.extra,false,'10 %'],[t.savings,false,true]].map(([label,standard,club])=><tr key={String(label)} className="border-t border-[#e2e9ee]"><th scope="row" className="p-3 font-medium sm:p-5">{label}</th>{[standard,club].map((value,i)=><td key={i} className={'p-3 text-center sm:p-5 '+(i?'bg-[#FFF7FA] font-bold text-[#BF0D51]':'text-[#637782]')}>{value===true?<Check size={18} className="mx-auto" aria-label={t.yes}/>:value===false?<span aria-label={t.no}>—</span>:value}</td>)}</tr>)}<tr className="border-t border-[#e2e9ee]"><th className="p-3 font-bold sm:p-5">{t.annual}</th><td className="p-3 text-center font-semibold sm:p-5">{t.free}</td><td className="break-words bg-[#FFF2F6] p-3 text-center font-bold text-[#BF0D51] sm:p-5">{displayedPrice}</td></tr></tbody>
    </table>
   </div>
  </section>
  <section className="mx-auto max-w-5xl px-5 pb-10 sm:px-8 md:pb-14">
   <h2 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl">{t.faq}</h2>
   {faq.map(([q,a])=><details key={q} className="group border-b border-[#e2e9ee] py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold sm:text-base">{q}<ChevronDown size={19} className="shrink-0 text-[#637782] transition-transform group-open:rotate-180" aria-hidden="true"/></summary><p className="mt-3 max-w-3xl text-sm leading-6 text-[#637782]">{a}</p></details>)}
  </section>
  <section className="bg-[#FAF8F9] px-5 py-10 sm:px-8">
   <div className="mx-auto flex max-w-5xl flex-col gap-4 rounded-2xl border border-[#e2e9ee] bg-white p-5 sm:p-7 md:flex-row md:items-center md:justify-between"><div><h2 className="text-xl font-bold">{t.closing}</h2><p className="mt-2 text-sm text-[#637782]">{displayedPrice} {t.year} · {t.noRenew}</p></div><div className="flex shrink-0 flex-col gap-2 sm:flex-row">{checkoutEnabled?<Link href={clubHref("/club/dashboard",locale)} className={primary}>{t.join}</Link>:<button disabled className={primary}>{t.join}</button>}<Link href={clubHref("/club/activate",locale)} className={secondary}>{t.activate}</Link></div></div>
   <p className="mx-auto mt-3 max-w-5xl text-xs leading-5 text-[#637782]">{t.terms}</p>
  </section>
 </main></ClubShell>;
}
