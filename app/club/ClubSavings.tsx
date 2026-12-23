'use client';
import {useState} from 'react';
export default function ClubSavings({amount,currency}:{amount:number;currency:string}){
 const money = new Intl.NumberFormat('fr-FR',{style:'currency',currency});
 const digits = money.resolvedOptions().maximumFractionDigits ?? 2;
 const factor = 10 ** digits;
 const step = Math.max(1, Math.round(amount/2));
 const limit = step * 1000;
 const [budget,setBudget]=useState(step*40);
 const gross=Math.round(budget*0.1*factor)/factor;
 const net=Math.round((gross-amount)*factor)/factor;
 return <section className="bg-[#FAF8F9]">
 <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
 <h2 className="mb-6 text-2xl font-bold sm:text-3xl">Combien pourriez-vous économiser ?</h2>
 <div className="grid gap-6 rounded-2xl border border-[#e2e9ee] bg-white p-5 shadow-[0_18px_55px_rgba(20,49,70,0.08)] md:grid-cols-2 md:p-7">
 <div><label htmlFor="club-budget" className="block text-sm font-semibold">Budget hôtelier annuel</label><div className="mt-3 flex items-center gap-2"><input id="club-budget" type="number" min={0} max={limit} step={step} value={budget} onChange={e=>setBudget(Math.min(limit,Math.max(0,Number(e.target.value)||0)))} className="w-full rounded-xl border border-[#dde6eb] bg-[#f8fafb] p-3 text-2xl font-semibold focus-visible:outline-[#BF0D51]"/><span>{currency}</span></div><input aria-label="Budget annuel" type="range" min={0} max={50000} step={50} value={budget} onChange={e=>setBudget(Number(e.target.value))} className="mt-5 w-full accent-[#BF0D51]"/><p className="mt-3 text-sm text-[#637782]">Simulation de 10 % de remise supplémentaire sur le prix Bosphoras.</p></div>
 <div aria-live="polite" className="rounded-xl bg-[#FFF2F6] p-5 text-[#172c3c]"><div className="flex flex-wrap justify-between gap-2 text-sm"><span>Réduction potentielle</span><strong>{money.format(gross)}</strong></div><div className="mt-2 flex flex-wrap justify-between gap-2 text-sm"><span>Adhésion annuelle</span><span>−{money.format(amount)}</span></div><div className="mt-4 border-t border-[#e2e9ee] pt-4"><p className="text-sm font-medium">Économie nette annuelle</p><p className="mt-1 text-3xl font-bold text-[#BF0D51]">{money.format(net)}</p><p className="mt-2 text-xs text-[#637782]">{net<0?'Adhésion non rentabilisée sur ce budget.':'Économie théorique, non garantie.'}</p></div></div>
 </div><p className="mt-3 text-xs text-[#637782]">Simulation théorique. Les éventuelles exclusions tarifaires seront précisées avant l’ouverture du Club.</p></div></section>;
}
