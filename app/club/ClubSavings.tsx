'use client';
import {useState} from 'react';
const eur = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
export default function ClubSavings(){
 const [budget,setBudget]=useState(2000);
 const gross=Math.round(budget*10)/100;
 const net=gross-49.99;
 return <section className="mx-auto max-w-5xl px-6 py-16 md:py-24">
 <p className="mb-3 text-center text-xs uppercase tracking-[0.25em] text-stone-600">Simulateur d’économies</p>
 <h2 className="mb-8 text-center font-serif text-4xl md:text-5xl">Combien pourriez-vous économiser ?</h2>
 <div className="grid gap-8 rounded-3xl border border-[#ded6c8] bg-white p-6 md:grid-cols-2 md:p-10">
 <div><label htmlFor="club-budget" className="block text-sm font-medium">Budget hôtelier annuel éligible</label><div className="mt-3 flex items-center gap-2"><input id="club-budget" type="number" min={0} max={50000} step={50} value={budget} onChange={e=>setBudget(Math.min(50000,Math.max(0,Number(e.target.value)||0)))} className="w-full rounded-lg border border-stone-300 p-3 text-2xl"/><span>€</span></div><input aria-label="Budget annuel" type="range" min={0} max={50000} step={50} value={budget} onChange={e=>setBudget(Number(e.target.value))} className="mt-6 w-full accent-[#98764c]"/><p className="mt-3 text-sm text-stone-500">Hypothèse : 10 % sur la totalité du budget éligible.</p></div>
 <div aria-live="polite" className="rounded-2xl bg-[#171717] p-6 text-white"><p className="text-sm text-stone-300">Réduction potentielle</p><p className="mt-1 text-2xl">{eur.format(gross)}</p><p className="mt-6 text-sm text-[#dbc39b]">Après le coût de l’adhésion</p><p className="mt-1 text-4xl font-light text-[#eadac0]">{eur.format(net)}</p><p className="mt-3 text-xs text-stone-300">{net<0?'Adhésion non rentabilisée sur ce budget.':'Économie nette théorique, non garantie.'}</p></div>
 </div><p className="mt-4 text-center text-xs text-stone-500">Simulation uniquement, sans connexion aux tarifs réels ni aux réservations.</p></section>;
}
