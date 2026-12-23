import type { Metadata } from 'next';
import Link from 'next/link';
import { Header, Footer } from '@/components/travel/TravelPages';
import ClubSavings from './ClubSavings';

export const metadata: Metadata = {
  title: 'Bosphoras Club™ | Voyagez plus. Dépensez moins.',
  description: 'Découvrez le projet de programme annuel Bosphoras Club.',
  robots: { index: false, follow: false },
};

const features = [
 ['Accès aux réservations','Oui','Oui'],
 ['Compte personnel','Oui','Oui'],
 ['Réduction hôtelière éligible','—','10 %'],
 ['Carte numérique','—','Oui'],
 ['Suivi des économies','—','Oui'],
 ['Tarif annuel','Gratuit','49,99 €'],
];
const faq = [
 ['Comment fonctionne le Club ?', 'Le projet prévoit une adhésion de douze mois, à partir de son activation. La remise cible est de 10 % sur les réservations hôtelières éligibles.'],
 ['Y a-t-il un renouvellement automatique ?', 'Non. Le renouvellement sera manuel.'],
 ['Puis-je activer un pass acheté chez un partenaire ?', 'Un code individuel devra être validé puis associé à votre compte Bosphoras. Les partenaires ne sont pas encore activés dans cette préversion.'],
 ['La remise s’applique-t-elle aux vols ?', 'Non. Elle concerne uniquement les hôtels éligibles.'],
 ['Puis-je acheter dès maintenant ?', 'Non. Les paiements et activations ne sont pas ouverts dans cette préversion. Les conditions définitives seront disponibles avant toute commercialisation.'],
];

export default function ClubPage() {
 return <div lang="fr"><Header locale="fr" slug="club" limitedLocales />
 <main data-preserve-editorial className="bg-[#f7f5f0] text-[#171717]">
  <div className="bg-[#24211d] px-4 py-3 text-center text-xs tracking-wide text-[#eadac0]">PRÉVERSION — aucune vente, activation ou remise réelle disponible</div>
  <section className="relative overflow-hidden bg-[#111111] text-white">
   <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center opacity-25" style={{backgroundImage:'url(/images/travel/bodrum-premium/mandarin-oriental/mandarin-infinity-pool-v2.webp)'}} />
   <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">
    <div><p className="mb-6 text-xs uppercase tracking-[0.34em] text-[#dbc39b]">Bosphoras Club™</p>
      <h1 className="font-serif text-5xl leading-[1.08] md:text-7xl">Voyagez plus.<br/>Dépensez moins.</h1>
      <p className="mt-6 max-w-md text-lg leading-relaxed text-stone-200">Le projet de Club privé : 10 % de réduction sur les réservations d’hôtels éligibles pendant 12 mois.</p>
      <p className="mt-8 text-4xl font-light">49,99 € <span className="text-base text-stone-300">/ an</span></p>
      <div className="mt-8 flex flex-wrap gap-3">
       <button disabled className="rounded-full bg-[#dbc39b] px-6 py-3 font-medium text-black opacity-70">Rejoindre le Club</button>
       <Link href="/club/activate" className="rounded-full border border-[#dbc39b] px-6 py-3 text-[#eadac0]">Activer mon pass</Link>
      </div><p className="mt-4 text-xs text-stone-300">Prix de lancement envisagé · Sans renouvellement automatique</p>
    </div>
    <div className="mx-auto w-full max-w-[440px]">
     <div aria-label="Exemple de carte, non valide" className="relative aspect-[1.586] overflow-hidden rounded-2xl border border-[#998366] bg-gradient-to-br from-[#37332d] via-[#141414] to-black p-7 shadow-2xl sm:p-9">
      <div className="flex items-start justify-between"><div className="text-sm tracking-[0.24em] text-[#e5cda7]">BOSPHORAS</div><span className="text-[10px] tracking-[0.2em] text-[#d9c39f]">CLUB™</span></div>
      <div className="absolute bottom-7 left-7 right-7 sm:bottom-9 sm:left-9 sm:right-9"><p className="mb-2 text-xs uppercase tracking-widest text-stone-400">Carte de démonstration</p><p className="text-xl tracking-widest text-[#eadac0]">NOM DU MEMBRE</p><div className="mt-4 flex justify-between text-xs tracking-widest text-[#dbc39b]"><span>•••• •••• ••••</span><span>MM / AAAA</span></div></div>
     </div><p className="mt-4 text-center text-xs text-stone-300">Illustration de la future carte numérique</p>
    </div>
   </div>
  </section>
  <ClubSavings />
  <section className="mx-auto max-w-4xl px-6 py-16"><h2 className="mb-8 text-center font-serif text-4xl">Deux façons de voyager</h2>
   <div className="overflow-x-auto rounded-2xl border border-[#ded6c8] bg-white"><table className="w-full text-left text-sm"><thead className="bg-[#181818] text-white"><tr><th className="p-4">Avantages prévus</th><th className="p-4">Standard</th><th className="p-4 text-[#dbc39b]">Club</th></tr></thead><tbody>{features.map(([label,standard,club])=><tr key={label} className="border-b border-stone-100"><th scope="row" className="p-4 font-medium">{label}</th><td className="p-4">{standard}</td><td className="p-4 font-semibold">{club}</td></tr>)}</tbody></table></div>
  </section>
  <section className="mx-auto max-w-3xl px-6 pb-20"><h2 className="mb-8 font-serif text-4xl">Questions fréquentes</h2>{faq.map(([q,a])=><details key={q} className="border-b border-[#ded6c8] py-5"><summary className="cursor-pointer font-medium">{q}</summary><p className="mt-3 text-sm leading-relaxed text-stone-600">{a}</p></details>)}<p className="mt-8 text-xs text-stone-600">Conditions commerciales en cours de validation. Aucun engagement ni paiement possible sur cette page de test.</p></section>
 </main><Footer locale="fr" /></div>;
}
