'use client';
import {useState} from 'react';

export default function ClubSavings({amount,currency}:{amount:number;currency:string}){
 const money=new Intl.NumberFormat('fr-FR',{style:'currency',currency,minimumFractionDigits:0});
 const digits=money.resolvedOptions().maximumFractionDigits ?? 2;
 const factor=10**digits;
 const step=amount>=1000?1000:amount>=100?100:50;
 const limit=Math.ceil(amount*100/step)*step;
 const initial=Math.ceil(amount*30/step)*step;
 const [budget,setBudget]=useState(initial);
 const gross=Math.round(budget*0.1*factor)/factor;
 const net=Math.round((gross-amount)*factor)/factor;
 const breakEven=amount*10;
 const set=(value:number)=>setBudget(Math.max(0,Math.min(limit,Number.isFinite(value)?value:0)));
 return <section id="economies" className="scroll-mt-24 bg-[#FAF8F9]">
  <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 md:py-14">
   <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Combien pourriez-vous économiser ?</h2>
   <p className="mt-2 text-sm leading-6 text-[#637782]">Estimez les économies sur vos réservations d’hôtels pendant un an.</p>
   <div className="mt-5 grid gap-6 rounded-2xl border border-[#e2e9ee] bg-white p-5 shadow-[0_18px_55px_rgba(20,49,70,0.08)] md:grid-cols-2 md:gap-10 md:p-7">
    <div className="flex flex-col justify-center">
     <label htmlFor="club-budget" className="text-sm font-semibold">Votre budget hôtelier annuel</label>
     <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#dde6eb] bg-[#f8fafb] px-4 py-3"><input id="club-budget" type="number" inputMode="decimal" min={0} max={limit} step={1} value={budget} onChange={e=>set(Number(e.target.value))} className="min-w-0 flex-1 bg-transparent text-2xl font-bold tabular-nums focus-visible:outline-[#BF0D51]"/><span className="text-sm text-[#637782]">{currency}</span></div>
     <input aria-label="Budget hôtelier annuel" type="range" min={0} max={limit} step={step} value={budget} onChange={e=>set(Number(e.target.value))} className="mt-5 h-6 w-full cursor-pointer accent-[#BF0D51]"/>
     <div className="mt-1 flex justify-between gap-2 text-xs text-[#637782]"><span>{money.format(0)}</span><span>{money.format(limit)}</span></div>
     <div className="mt-4 flex flex-wrap gap-2">{[10,25,50].map(multiplier=>{const v=Math.ceil(amount*multiplier/step)*step;return <button type="button" key={multiplier} onClick={()=>set(v)} aria-pressed={budget===v} className={'rounded-lg border px-3 py-2 text-xs font-semibold '+(budget===v?'border-[#BF0D51] bg-[#FFF2F6] text-[#BF0D51]':'border-[#e2e9ee] text-[#536575] hover:bg-[#FAF8F9]')}>{money.format(v)}</button>})}</div>
     <p className="mt-4 text-sm leading-6 text-[#536575]">Votre adhésion est rentabilisée à partir de <strong>{money.format(breakEven)}</strong> de réservations bénéficiant de la remise.</p>
    </div>
    <div aria-live="polite" className="rounded-xl bg-[#FFF2F6] p-5 sm:p-6">
     <p className="text-sm font-semibold">Vos économies nettes sur un an</p><p className="mt-2 break-words text-4xl font-bold tabular-nums text-[#BF0D51]">{money.format(net)}</p>
     <p className="mt-2 text-xs text-[#637782]">{net<0?'Adhésion non rentabilisée sur ce budget.':'Estimation après déduction du prix de l’adhésion.'}</p>
     <div className="mt-5 space-y-3 border-t border-[#e2e9ee] pt-4"><div className="flex flex-wrap justify-between gap-2 text-sm"><span>Réduction supplémentaire de 10 %</span><strong>{money.format(gross)}</strong></div><div className="flex flex-wrap justify-between gap-2 text-sm"><span>Adhésion annuelle</span><span>−{money.format(amount)}</span></div></div>
    </div>
   </div>
   <p className="mt-3 text-xs leading-5 text-[#637782]">Simulation théorique, sous réserve des conditions tarifaires définitives. Les économies ne sont pas garanties.</p>
  </div>
 </section>;
}
