'use client';
import {useRef,useState} from 'react';
import {BedDouble,MapPin,SlidersHorizontal,X,Check,ArrowLeft} from 'lucide-react';
import {HotelPriceBlock} from '@/components/travel/HotelPriceBlock';
import {HotelResultCard} from '@/components/travel/HotelResultFilters';
import {HotelResultsMap} from '@/components/travel/HotelResultsMap';
import {HotelOfferComparison} from '@/components/travel/HotelOfferComparison';
import {visibleClubAmount,clubTargetAmount} from '@/lib/travel/clubPriceDisplay';
import {clubTravelWords} from '@/components/travel/clubTravelWords';
import type {TravelLocale} from '@/lib/travel/i18n';

const hotels=[
 {id:'fixture-a',name:'Hôtel du Bosphore',area:'Karaköy',rating:9.2,lat:41.024,lng:28.979,price:580},
 {id:'fixture-b',name:'Maison de Galata',area:'Galata',rating:8.8,lat:41.029,lng:28.973,price:420},
 {id:'fixture-c',name:'Terrasse de Pera',area:'Beyoğlu',rating:9.1,lat:41.035,lng:28.976,price:690},
];
type Hotel=typeof hotels[number];
const primary='min-h-11 rounded-lg bg-[#BF0D51] px-4 py-2.5 text-sm font-semibold text-white';
export default function ClubHotelPreview(){
 const [locale,setLocale]=useState<TravelLocale>('fr');
 const [showMap,setShowMap]=useState(false);
 const [member,setMember]=useState(false);
 const [privateRate,setPrivateRate]=useState(false);
 const [budget,setBudget]=useState('');
 const [sort,setSort]=useState('recommended');
 const [selected,setSelected]=useState<Hotel|null>(null);
 const [panelHotel,setPanelHotel]=useState<Hotel>(hotels[0]);
 const dialog=useRef<HTMLDialogElement>(null);
 const previousFocus=useRef<HTMLElement|null>(null);
 const english=locale!=='fr';
 const w=clubTravelWords[locale];
 function openClub(h:Hotel){previousFocus.current=document.activeElement as HTMLElement;setPanelHotel(h);dialog.current?.showModal();}
 const pair=(h:Hotel)=>visibleClubAmount(h.price,'EUR',{amount:clubTargetAmount(h.price,'EUR')??0,currency:'EUR',sameConditions:true,bookable:true,supplierVerified:true,publicDisplayAllowed:!privateRate,memberDisplayAllowed:true,validUntil:Date.now()+60000},member);
 const display=(h:Hotel)=><div className="space-y-2"><p className="text-xs text-[#536575]">{english?'3 nights, taxes included':'3 nuits, taxes incluses'}</p><HotelPriceBlock locale={locale} currency="EUR" publicAmount={h.price} clubAmount={pair(h)}/>{!member&&<button type="button" onClick={()=>openClub(h)} className="min-h-11 w-full text-start text-xs font-semibold text-[#BF0D51]">{w[2]}</button>}</div>;
 const applicable=(h:Hotel)=>member?(pair(h)??h.price):h.price;
 const visible=hotels.filter(h=>!budget||applicable(h)<=Number(budget)).sort((a,b)=>sort==='lowest'?applicable(a)-applicable(b):0);
 const photo=(h:Hotel)=><div className="flex aspect-[16/9] flex-col items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-[#e7e2dd] via-[#d5e0de] to-[#89a6b1] text-[#183341] sm:aspect-[4/3]"><BedDouble size={38} strokeWidth={1.2}/><span className="text-xs font-medium">{h.area} · {english?'Illustration':'Illustration'}</span></div>;
 return <div lang={locale} dir={locale==='ar'?'rtl':'ltr'} className="min-h-screen bg-[#f5f7f8] text-[#183341]">
 <header className="border-b bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4"><strong className="text-xl tracking-tight">BOSPHORAS<span className="text-[#BF0D51]">™</span></strong><button onClick={()=>openClub(hotels[0])} className="min-h-11 px-3 font-semibold text-[#BF0D51]">Club</button><select aria-label="Language" value={locale} onChange={e=>setLocale(e.target.value as TravelLocale)} className="min-h-11 rounded-lg border bg-white px-2">{['fr','en','de','tr','ru','ar','es','it','pt','zh'].map(l=><option key={l} value={l}>{l.toUpperCase()}</option>)}</select></div></header>
 <main className="mx-auto max-w-7xl space-y-4 px-3 py-5 sm:px-6">
 <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm">{english?'Design preview · fictional hotels and prices · no purchases':'Prévisualisation UX · hôtels et prix fictifs · aucune vente'}</p>
 <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4"><div><h1 className="text-2xl font-bold">Istanbul</h1><p className="mt-1 text-sm text-[#576b77]">{english?'12–15 March · 2 adults · 1 room':'12–15 mars · 2 adultes · 1 chambre'}</p></div><div className="flex gap-2"><button onClick={()=>setShowMap(v=>!v)} aria-pressed={showMap} className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 font-semibold"><MapPin size={18}/>{showMap?(english?'Hide map':'Masquer la carte'):(english?'Map':'Carte')}</button></div></div>
 <details className="rounded-lg border bg-white p-3"><summary className="cursor-pointer text-sm font-medium">{english?'Preview scenarios':'Scénarios de prévisualisation'}</summary><div className="mt-3 flex flex-wrap gap-4 text-sm"><label><input type="checkbox" checked={member} onChange={e=>setMember(e.target.checked)} className="me-2 accent-[#BF0D51]"/>{english?'Simulated active member':'Membre actif simulé'}</label><label><input type="checkbox" checked={privateRate} onChange={e=>setPrivateRate(e.target.checked)} className="me-2 accent-[#BF0D51]"/>{english?'Private rate':'Tarif privé'}</label></div></details>
 <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]"><aside className="h-fit rounded-xl border bg-white p-4"><h2 className="flex items-center gap-2 font-bold"><SlidersHorizontal size={18}/>{english?'Filters':'Filtres'}</h2><label className="mt-3 block text-sm">{english?'Budget for stay':'Budget du séjour'}<input type="number" min="0" value={budget} onChange={e=>setBudget(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border px-3"/></label><label className="mt-3 block text-sm">{english?'Sort':'Trier'}<select value={sort} onChange={e=>setSort(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border bg-white px-2"><option value="recommended">{english?'Recommended':'Recommandés'}</option><option value="lowest">{english?'Lowest price':'Prix croissant'}</option></select></label></aside>
 <section className="min-w-0 space-y-3">
 {showMap&&<HotelResultsMap fixture points={visible.map(h=>({id:h.id,name:h.name,latitude:h.lat,longitude:h.lng,price:applicable(h),reference:false,href:'#result-'+h.id,priceNode:display(h)}))} locale={locale} currency="EUR" context=""/>}
 {visible.map(h=><div key={h.id} id={'result-'+h.id}><HotelResultCard item={{id:h.id,name:h.name,latitude:h.lat,longitude:h.lng,href:'#rooms',rating:h.rating,stars:5,rates:[],amenities:[],distance:null,node:<>{photo(h)}<div><h2 className="text-xl font-bold">{h.name}</h2><p className="text-sm text-[#576b77]">{h.area}, Istanbul</p><p className="mt-2 text-[#a17d48]">★★★★★</p><span className="mt-2 inline-block rounded bg-[#183341] px-2 py-1 text-sm font-bold text-white">{h.rating}</span><p className="mt-3 text-sm">{english?'Double room · Breakfast included':'Chambre double · Petit-déjeuner inclus'}</p><p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-700"><Check size={15}/>{english?'Free cancellation':'Annulation gratuite'}</p></div></>,empty:display(h),link:<a href="#rooms" onClick={()=>setSelected(h)} className={primary+' text-center'}>{english?'View rooms':'Voir les chambres'}</a>}}/></div>)}
 {!visible.length&&<p className="rounded-xl bg-white p-4">{english?'No matching hotels.':'Aucun hôtel pour ces filtres.'}</p>}
 </section></div>
 {selected&&<section id="rooms" className="scroll-mt-4 space-y-3 rounded-xl border bg-white p-4"><button onClick={()=>setSelected(null)} className="inline-flex min-h-11 items-center gap-2 font-semibold"><ArrowLeft size={18}/>{english?'Back to results':'Retour aux résultats'}</button><h2 className="text-xl font-bold">{selected.name} · {english?'Rooms':'Chambres'}</h2><HotelOfferComparison locale={locale} groups={[{key:'room',room:<>{photo(selected)}<strong>{english?'Double room':'Chambre double'}</strong></>,choices:[{key:'offer',price:applicable(selected),boards:['BI'],payments:['NUITEE_PAY'],refundable:true,complete:true,node:<div className="grid gap-3 p-4 sm:grid-cols-2"><p>{english?'Breakfast included · Free cancellation':'Petit-déjeuner inclus · Annulation gratuite'}</p>{display(selected)}</div>}]}]}/></section>}
 </main>
 <dialog ref={dialog} onClose={()=>previousFocus.current?.focus()} className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-auto rounded-t-2xl bg-white p-6 text-[#183341] backdrop:bg-black/40 sm:inset-y-0 sm:end-0 sm:start-auto sm:h-full sm:max-h-full sm:w-[430px] sm:rounded-none">
 <button aria-label={english?'Close':'Fermer'} onClick={()=>dialog.current?.close()} className="absolute end-3 top-3 grid h-11 w-11 place-items-center rounded-full border"><X size={20}/></button>
 <p className="text-xs font-semibold text-[#BF0D51]">BOSPHORAS CLUB</p><h2 className="mt-5 text-2xl font-bold">{panelHotel.name}</h2><p className="mt-2 text-sm">{english?'3 nights · 2 adults · 1 room':'3 nuits · 2 adultes · 1 chambre'}</p>
 <div className="my-5"><HotelPriceBlock locale={locale} currency="EUR" publicAmount={panelHotel.price} clubAmount={pair(panelHotel)}/></div>
 <div className="rounded-xl bg-[#183341] p-5 text-white"><p className="text-xs tracking-[.18em]">BOSPHORAS CLUB</p><p className="mt-5 text-xl font-semibold">{member?(english?'Active membership (simulation)':'Adhésion active (simulation)'):(english?'Annual membership · France example':'Adhésion annuelle · exemple France')}</p>{!member&&<p className="mt-2 text-lg">89 € TTC · 12 {english?'months':'mois'}</p>}</div>
 <p className="mt-4 text-sm text-[#576b77]">{english?'Illustration only. No real membership, rate or payment is available here.':'Illustration uniquement. Aucun tarif, compte ou paiement réel sur cette page.'}</p>
 <button onClick={()=>dialog.current?.close()} className={primary+' mt-5 w-full'}>{w[6]}</button>
 </dialog>
 </div>;
}
