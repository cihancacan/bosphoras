import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BedDouble, CalendarDays, Check, ChevronDown, CreditCard, ShieldCheck, Wallet } from 'lucide-react';
import ClubSavings from './ClubSavings';
import { clubPrice, formatClubPrice } from './pricing';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
 title: 'Bosphoras Club™ | Voyagez plus. Dépensez moins.',
 description: 'Découvrez le programme annuel Bosphoras Club.',
 robots: {index:false,follow:false},
};

const faq = [
 ['Comment est calculée la remise ?', 'Le prix de départ est le tarif Bosphoras pour la même chambre, les mêmes dates et les mêmes conditions. Le principe du Club est de ne jamais augmenter ce prix pour ensuite appliquer la remise. Les éventuelles exclusions seront précisées avant la commercialisation.'],
 ['Combien de temps dure mon adhésion ?', 'Douze mois à compter de son activation. Aucun renouvellement automatique : vous décidez si vous souhaitez renouveler.'],
 ['La remise s’applique-t-elle aux vols ?', 'Non. Le programme Club concerne les réservations d’hôtels.'],
 ['J’ai acheté un pass auprès d’un partenaire. Comment l’utiliser ?', 'Après validation, votre code individuel sera associé à votre compte Bosphoras.'],
 ['Quand pourrai-je rejoindre le Club ?', 'Le programme est en cours de préparation. Les achats, activations et remises ne sont pas encore disponibles.'],
];
const primary='inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#BF0D51] px-6 py-3 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0D51] disabled:cursor-not-allowed';
const secondary='inline-flex min-h-12 items-center justify-center rounded-xl border border-[#dde6eb] bg-white px-6 py-3 text-sm font-semibold text-[#172c3c] hover:bg-[#FFF2F6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51]';

export default async function ClubPage(){
 const price=await clubPrice();
 const priceLabel=formatClubPrice(price);
 const money=(amount:number)=>formatClubPrice({currency:price.currency,amount});
 const unit=price.amount>=1000?1000:100;
 const example=Math.max(unit,Math.ceil(price.amount*4/unit)*unit);
 const discount=example/10;
 const benefits=[
  {Icon:BedDouble,title:'10 % de remise supplémentaire',description:'Sur le prix Bosphoras avant avantage Club.'},
  {Icon:CalendarDays,title:'12 mois pour en profiter',description:'Un seul paiement. Aucun renouvellement automatique.'},
  {Icon:Wallet,title:'Vos économies à portée de main',description:'Un espace membre pour suivre les avantages obtenus.'},
 ];
 return <main data-preserve-editorial className="bg-white text-[#172c3c]">
  <section className="bg-[#FAF8F9]">
   <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 pb-8 pt-7 sm:px-8 md:grid-cols-[1fr_1fr] md:gap-12 md:py-12 lg:gap-16">
    <div>
      <h1 className="text-3xl font-bold leading-tight tracking-[-0.035em] sm:text-5xl">Bosphoras Club™</h1>
      <p className="mt-4 text-[clamp(29px,7vw,49px)] font-bold leading-[1.12] tracking-[-0.04em]">Des prix déjà bas.<br/><span className="text-[#BF0D51]">10 % de moins.</span></p>
      <p className="mt-4 max-w-xl text-base leading-7 text-[#536575] md:text-lg">BosAlgo™ recherche les tarifs les plus avantageux. Le Club vous permet d’économiser 10 % supplémentaires sur nos prix hôteliers pendant 12 mois.</p>
      <div className="mt-5 flex items-baseline gap-2"><span className="text-3xl font-bold tabular-nums">{priceLabel}</span><span className="text-sm text-[#637782]">/ an</span></div>
      <p className="mt-1 text-sm text-[#637782]">Paiement unique, sans renouvellement automatique.</p>
      <div className="mt-5 grid gap-2 sm:flex"><button disabled className={primary}>Rejoindre le Club <ArrowRight size={17} aria-hidden="true"/></button><Link href="/club/activate" className={secondary}>Activer mon pass</Link></div>
      <p className="mt-3 text-xs leading-5 text-[#637782]">Préversion : achats, activations et remises non disponibles.</p>
    </div>
    <div className="relative isolate flex min-h-[290px] items-end justify-center overflow-hidden rounded-2xl bg-[#172c3c] px-5 pb-6 pt-12 sm:min-h-[365px] md:min-h-[430px]">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center" style={{backgroundImage:'linear-gradient(180deg,rgba(12,27,40,.03),rgba(12,27,40,.28) 45%,rgba(12,27,40,.65)),url(/images/travel/bodrum-premium/mandarin-oriental/mandarin-infinity-pool-v2.webp)'}}/>
      <div className="w-full max-w-[365px]">
       <div aria-label="Exemple de carte membre non valide" className="relative aspect-[1.586] overflow-hidden rounded-2xl border border-white/30 bg-gradient-to-br from-[#233d4b] via-[#172c3c] to-[#172c3c] p-5 text-white shadow-[0_22px_55px_rgba(8,24,35,.42)] sm:p-7">
        <div aria-hidden="true" className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#BF0D51]/55 blur-3xl"/>
        <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10"/>
        <div aria-hidden="true" className="absolute -right-12 -top-12 h-64 w-64 rounded-full border border-white/10"/>
        <div className="relative flex items-center justify-between"><span className="text-xl font-semibold tracking-tight">Bosphoras<span className="text-[#FFD5E5]">.</span></span><span className="text-sm font-semibold text-[#FFD5E5]">Club™</span></div>
        <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7"><CreditCard size={26} strokeWidth={1.2} aria-hidden="true" className="mb-3 text-[#FFD5E5]"/><p className="text-base font-semibold">Nom du membre</p><div className="mt-2 flex justify-between gap-2 text-xs text-[#FFD5E5] sm:text-sm"><span>•••• •••• ••••</span><span>MM / AAAA</span></div></div>
       </div>
       <p className="mt-3 text-center text-xs text-white">Illustration de la carte membre</p>
      </div>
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
    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Même hôtel, mêmes conditions.<br/>Un prix encore plus bas.</h2>
    <p className="mt-4 max-w-xl text-base leading-7 text-[#536575]">Pas de prix gonflé avant la remise. Le prix Bosphoras reste notre point de départ : le Club vient simplement déduire 10 % de ce tarif.</p>
    <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#172c3c]"><ShieldCheck size={19} className="shrink-0 text-[#BF0D51]" aria-hidden="true"/>Même chambre, mêmes dates, mêmes conditions.</div>
   </div>
   <div className="overflow-hidden rounded-2xl border border-[#e2e9ee] bg-white shadow-[0_18px_55px_rgba(20,49,70,0.08)]">
    <div className="flex items-center gap-3 border-b border-[#e2e9ee] p-4 sm:p-5"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FAF8F9] text-[#BF0D51]"><BedDouble size={22} aria-hidden="true"/></div><div><p className="text-sm font-bold">Votre prochain séjour</p><p className="text-xs text-[#637782]">Exemple de calcul, pas une offre réelle.</p></div></div>
    <div className="space-y-3 p-4 sm:p-5">
     <div className="flex items-baseline justify-between gap-3"><span className="text-sm text-[#536575]">Prix Bosphoras</span><strong className="text-xl tabular-nums">{money(example)}</strong></div>
     <div className="flex items-baseline justify-between gap-3"><span className="text-sm font-semibold text-[#BF0D51]">Remise Club (10 %)</span><strong className="text-[#BF0D51]">−{money(discount)}</strong></div>
     <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF2F6] p-4"><span className="text-sm font-semibold">Prix membre Club</span><span className="text-3xl font-bold tabular-nums text-[#BF0D51]">{money(example-discount)}</span></div>
    </div>
   </div>
  </section>
  <ClubSavings amount={price.amount} currency={price.currency}/>
  <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
   <h2 className="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">Choisissez votre façon de voyager</h2>
   <div className="overflow-hidden rounded-2xl border border-[#e2e9ee]">
    <table className="w-full table-fixed text-left text-xs sm:text-sm">
     <thead><tr className="bg-[#FAF8F9]"><th className="w-[46%] p-3 sm:p-5">Avantages</th><th className="p-3 text-center sm:p-5">Standard</th><th className="bg-[#FFF2F6] p-3 text-center text-[#BF0D51] sm:p-5">Club</th></tr></thead>
     <tbody>{[['Accès aux réservations',true,true],['Compte personnel',true,true],['Réduction supplémentaire',false,'10 %'],['Carte numérique',false,true],['Suivi des économies',false,true]].map(([label,standard,club])=><tr key={String(label)} className="border-t border-[#e2e9ee]"><th scope="row" className="p-3 font-medium sm:p-5">{label}</th>{[standard,club].map((value,i)=><td key={i} className={'p-3 text-center sm:p-5 '+(i?'bg-[#FFF7FA] font-bold text-[#BF0D51]':'text-[#637782]')}>{value===true?<Check size={18} className="mx-auto" aria-label="Oui"/>:value===false?<span aria-label="Non">—</span>:value}</td>)}</tr>)}<tr className="border-t border-[#e2e9ee]"><th className="p-3 font-bold sm:p-5">Tarif annuel</th><td className="p-3 text-center font-semibold sm:p-5">Gratuit</td><td className="break-words bg-[#FFF2F6] p-3 text-center font-bold text-[#BF0D51] sm:p-5">{priceLabel}</td></tr></tbody>
    </table>
   </div>
  </section>
  <section className="mx-auto max-w-5xl px-5 pb-10 sm:px-8 md:pb-14">
   <h2 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl">Questions fréquentes</h2>
   {faq.map(([q,a])=><details key={q} className="group border-b border-[#e2e9ee] py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold sm:text-base">{q}<ChevronDown size={19} className="shrink-0 text-[#637782] transition-transform group-open:rotate-180" aria-hidden="true"/></summary><p className="mt-3 max-w-3xl text-sm leading-6 text-[#637782]">{a}</p></details>)}
  </section>
  <section className="bg-[#FAF8F9] px-5 py-10 sm:px-8">
   <div className="mx-auto flex max-w-5xl flex-col gap-4 rounded-2xl border border-[#e2e9ee] bg-white p-5 sm:p-7 md:flex-row md:items-center md:justify-between"><div><h2 className="text-xl font-bold">Une adhésion, toute une année pour économiser.</h2><p className="mt-2 text-sm text-[#637782]">{priceLabel} / an · Sans renouvellement automatique</p></div><div className="flex shrink-0 flex-col gap-2 sm:flex-row"><button disabled className={primary}>Rejoindre le Club</button><Link href="/club/activate" className={secondary}>Activer mon pass</Link></div></div>
   <p className="mx-auto mt-3 max-w-5xl text-xs leading-5 text-[#637782]">Programme en préparation. Conditions et éventuelles exclusions tarifaires à confirmer avant la commercialisation. Aucun paiement ni avantage réel disponible sur cette préversion.</p>
  </section>
 </main>;
}
