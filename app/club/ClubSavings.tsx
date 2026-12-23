'use client';
import {useState} from 'react';
const eur = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
export default function ClubSavings(){
 const [budget,setBudget]=useState(2000);
 const gross=Math.round(budget*10)/100;
 const net=gross-49.99;
 return <section className="bg-[#FAF8F9]">
 <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
 <h2 className="mb-6 text-2xl font-bold sm:text-3xl">Combien pourriez-vous économiser ?</h2>
 <div className="grid gap-6 rounded-2xl border border-[#e2e9ee] bg-white p-5 shadow-[0_18px_55px_rgba(20,49,70,0.08)] md:grid-cols-2 md:p-7">
 <div><label htmlFor="club-budget" className="block text-sm font-semibold">Budget hôtelier annuel éligible</label><div className="mt-3 flex items-center gap-2"><input id="club-budget" type="number" min={0} max={50000} step={50} value={budget} onChange={e=>setBudget(Math.min(50000,Math.max(0,Number(e.target.value)||0)))} className="w-full rounded-xl border border-[#dde6eb] bg-[#f8fafb] p-3 text-2xl font-semibold focus-visible:outline-[#BF0D51]"/><span>€</span></div><input aria-label="Budget annuel" type="range" min={0} max={50000} step={50} value={budget} onChange={e=>setBudget(Number(e.target.value))} className="mt-5 w-full accent-[#BF0D51]"/><p className="mt-3 text-sm text-[#637782]">Remise de 10 % sur le budget éligible.</p></div>
 <div aria-live="polite" className="rounded-xl bg-[#FFF2F6] p-5 text-[#172c3c]"><div className="flex flex-wrap justify-between gap-2 text-sm"><span>Réduction potentielle</span><strong>{eur.format(gross)}</strong></div><div className="mt-2 flex flex-wrap justify-between gap-2 text-sm"><span>Adhésion annuelle</span><span>−49,99 €</span></div><div className="mt-4 border-t border-[#e2e9ee] pt-4"><p className="text-sm font-medium">Économie nette annuelle</p><p className="mt-1 text-3xl font-bold text-[#BF0D51]">{eur.format(net)}</p><p className="mt-2 text-xs text-[#637782]">{net<0?'Adhésion non rentabilisée sur ce budget.':'Économie théorique, non garantie.'}</p></div></div>
 </div><p className="mt-3 text-xs text-[#637782]">Simulation uniquement, sans connexion aux tarifs réels ni aux réservations.</p></div></section>;
}
