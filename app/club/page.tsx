import type { Metadata } from 'next';
import Link from 'next/link';
import ClubSavings from './ClubSavings';

export const metadata: Metadata = {
  title: 'Bosphoras Club™ | Voyagez plus. Dépensez moins.',
  description: 'Découvrez le programme annuel Bosphoras Club.',
  robots: { index: false, follow: false },
};

const features = [
 ['Accès aux réservations','Oui','Oui'],
 ['Compte personnel','Oui','Oui'],
 ['Réduction sur les hôtels éligibles','—','10 %'],
 ['Carte numérique','—','Oui'],
 ['Suivi des économies','—','Oui'],
 ['Tarif annuel','Gratuit','49,99 €'],
];
const faq = [
 ['Comment fonctionne le Club ?', 'Le projet prévoit une adhésion de douze mois à partir de son activation, avec une remise de 10 % sur les réservations hôtelières éligibles.'],
 ['Y a-t-il un renouvellement automatique ?', 'Non, le renouvellement sera manuel.'],
 ['Puis-je activer un pass acheté chez un partenaire ?', 'Après validation, le code individuel sera associé à votre compte Bosphoras.'],
 ['La remise s’applique-t-elle aux vols ?', 'Non, seuls les hôtels éligibles sont concernés.'],
 ['Puis-je acheter dès maintenant ?', 'Non. Les paiements et activations ne sont pas ouverts dans cette préversion.'],
];

export default function ClubPage() {
 return <main data-preserve-editorial className="bg-white text-[#172c3c]">
  <section className="relative isolate overflow-hidden bg-[#172c3c] text-white">
   <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center" style={{backgroundImage:'linear-gradient(90deg,rgba(14,30,42,.88),rgba(14,30,42,.52)),url(/images/travel/bodrum-premium/mandarin-oriental/mandarin-infinity-pool-v2.webp)'}} />
   <div className="mx-auto grid max-w-7xl items-center gap-9 px-5 py-10 sm:px-8 md:grid-cols-2 md:gap-16 md:py-16">
    <div>
      <h1 className="text-3xl font-bold leading-tight tracking-[-0.035em] sm:text-[2.5rem] md:text-[3.3rem]">Bosphoras Club™</h1>
      <p className="mt-3 max-w-lg text-base leading-7 sm:text-lg">Voyagez plus, dépensez moins. Profitez de <strong className="text-[#FFD5E5]">10 % de réduction</strong> sur les réservations d’hôtels éligibles pendant 12 mois.</p>
      <p className="mt-6 text-3xl font-bold">49,99 € <span className="text-base font-medium">/ an</span></p>
      <p className="mt-2 text-sm text-white/90">Sans renouvellement automatique.</p>
      <div className="mt-6 flex flex-wrap gap-3">
       <button disabled className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#BF0D51] px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed">Rejoindre le Club</button>
       <Link href="/club/activate" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white bg-white px-6 py-3 text-sm font-semibold text-[#172c3c] hover:bg-[#FFF2F6]">Activer mon pass</Link>
      </div>
      <p className="mt-3 text-xs text-white/90">Préversion : les achats, activations et remises ne sont pas encore disponibles.</p>
    </div>
    <div className="mx-auto w-full max-w-[420px]">
     <div aria-label="Exemple de carte, non valide" className="relative aspect-[1.586] overflow-hidden rounded-2xl border border-[#FFD5E5]/40 bg-[#172c3c] p-6 shadow-[0_18px_55px_rgba(20,49,70,0.28)] sm:p-8">
      <div aria-hidden="true" className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#BF0D51]/30 blur-3xl"/>
      <div className="relative flex items-start justify-between"><div className="text-xl font-semibold">Bosphoras<span className="text-[#FFD5E5]">.</span></div><span className="text-sm font-semibold text-[#FFD5E5]">Club™</span></div>
      <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8 sm:right-8"><p className="text-xs text-white/70">Membre</p><p className="mt-1 text-lg font-semibold text-white">Nom du membre</p><div className="mt-4 flex justify-between text-sm text-[#FFD5E5]"><span>•••• •••• ••••</span><span>MM / AAAA</span></div></div>
     </div><p className="mt-3 text-center text-xs text-white/85">Exemple de carte numérique</p>
    </div>
   </div>
  </section>
  <ClubSavings />
  <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14"><h2 className="mb-6 text-2xl font-bold sm:text-3xl">Les avantages du Club</h2>
   <div className="overflow-x-auto rounded-xl border border-[#e2e9ee] bg-white"><table className="w-full text-left text-sm"><thead className="bg-[#FAF8F9]"><tr><th className="p-4">Avantages</th><th className="p-4">Standard</th><th className="p-4 text-[#BF0D51]">Club</th></tr></thead><tbody>{features.map(([label,standard,club])=><tr key={label} className="border-t border-[#e2e9ee]"><th scope="row" className="p-4 font-medium">{label}</th><td className="p-4">{standard}</td><td className="p-4 font-semibold text-[#BF0D51]">{club}</td></tr>)}</tbody></table></div>
  </section>
  <section className="mx-auto max-w-5xl px-5 pb-14 sm:px-8"><h2 className="mb-4 text-2xl font-bold sm:text-3xl">Questions fréquentes</h2>{faq.map(([q,a])=><details key={q} className="border-b border-[#e2e9ee] py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-3 text-sm leading-relaxed text-[#637782]">{a}</p></details>)}<p className="mt-5 text-xs text-[#637782]">Conditions commerciales en cours de validation. Aucun engagement ni paiement possible sur cette page de test.</p></section>
 </main>;
}
