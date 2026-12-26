'use client';
import {useState,type ReactNode} from 'react';
import type {TravelLocale} from '@/lib/travel/i18n';
import {hotelRoomBrowseWords} from './hotelRoomBrowseWords';
import {offerWords,boardLabel,paymentLabel} from './hotelOfferWords';
import {hotelRoomOfferWords} from './hotelRoomOfferWords';
import {commonRoomBoard,filterRoomOfferGroups,type RoomOfferOption,type RoomOfferCriteria} from '@/lib/travel/hotelEngineRoomOffers';
import {hotelUxWords} from './hotelUxWords';
import styles from './HotelDetailLayout.module.css';
import {SlidersHorizontal,ChevronDown, Coffee, ShieldCheck, Plus, Minus} from 'lucide-react';

import {HotelSelect} from './HotelVisuals';
type Choice=RoomOfferOption&{node:ReactNode};
type RoomGroup={key:string;room:ReactNode;choices:Choice[]};
const defaultCriteria:RoomOfferCriteria={board:'',payment:'',refund:false,complete:false,sort:'asc'};
function RoomGroupCard({group,locale}:{group:RoomGroup;locale:TravelLocale}){
 const browse=hotelRoomBrowseWords[locale], [expandedFor,setExpandedFor]=useState('');
 const signature=group.choices.map(c=>c.key).join(',');const expanded=expandedFor===signature;
 const displayed=expanded?group.choices:group.choices.slice(0,2);
 return <section data-room-offer-group className={styles.roomOfferGroup+" grid min-w-0 overflow-hidden bg-white lg:grid-cols-[minmax(0,250px)_minmax(0,1fr)]"}>
  <div className="grid min-w-0 content-start gap-4 border-b border-[#dce6e9] bg-[#f9fafb] p-3 sm:p-4 lg:border-b-0 lg:border-e">{group.room}</div>
  <div className="min-w-0">
   <div className="divide-y divide-[#dce6e9]">{displayed.map(c=><div key={c.key} data-room-offer>{c.node}</div>)}</div>
   {group.choices.length>2&&<div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dce6e9] p-3 sm:px-4"><span className="text-xs text-[#576b77]" aria-live="polite">{browse[3]}: {displayed.length} / {group.choices.length}</span><button type="button" aria-expanded={expanded} className={styles.filterChip} onClick={()=>setExpandedFor(v=>v===signature?'':signature)}>{expanded?<Minus size={17}/>:<Plus size={17}/>} {expanded?browse[2]:browse[1]+' ('+(group.choices.length-displayed.length)+')'}</button></div>}
  </div>
 </section>;
}
export function HotelOfferComparison({groups,locale}:{groups:RoomGroup[];locale:TravelLocale}){
 const [criteria,setCriteria]=useState<RoomOfferCriteria>(defaultCriteria), [advanced,setAdvanced]=useState(false);
 const ux=hotelUxWords(locale);
 const w=offerWords[locale], words=hotelRoomOfferWords[locale], browse=hotelRoomBrowseWords[locale];
 const all=groups.flatMap(g=>g.choices);
 const boards=[...new Set(all.map(c=>commonRoomBoard(c.boards)).filter(Boolean))];
 const payments=[...new Set(all.flatMap(c=>c.payments))];
 const visible=filterRoomOfferGroups<Choice,RoomGroup>(groups,criteria);
 const count=visible.reduce((n,g)=>n+g.choices.length,0);
 const active=criteria.board||criteria.payment||criteria.refund||criteria.complete||criteria.sort!=='asc';
 function update<K extends keyof RoomOfferCriteria>(key:K,value:RoomOfferCriteria[K]){setCriteria(c=>({...c,[key]:value}));}
 const field=styles.offerField;
 if(!all.length)return null;
 return <div data-hotel-room-comparison className="min-w-0 space-y-4">
  <div className={styles.offerFilters+" space-y-3 bg-white p-3 sm:p-4"}>
   <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="flex items-center gap-2 font-semibold"><SlidersHorizontal className="shrink-0" size={18} aria-hidden="true"/>{words[0]}</h3><p role="status" className="text-xs font-semibold text-[#576b77]">{browse[3]}: {count} / {all.length}</p></div>
   <div className="flex flex-wrap items-center gap-2">
    {boards.includes('BI')&&<button type="button" className={styles.filterChip} aria-pressed={criteria.board==='BI'} onClick={()=>update('board',criteria.board==='BI'?'':'BI')}><Coffee size={17}/>{boardLabel(locale,'BI','Breakfast')}</button>}
    {all.some(c=>c.refundable)&&<button type="button" className={styles.filterChip} aria-pressed={criteria.refund} onClick={()=>update('refund',!criteria.refund)}><ShieldCheck size={17}/>{w[6]}</button>}
    <button type="button" className={styles.mobileMore} aria-expanded={advanced} onClick={()=>setAdvanced(v=>!v)}><SlidersHorizontal size={15}/>{ux.more}<ChevronDown size={15}/></button>
    {active&&<button type="button" className="min-h-11 ms-auto text-sm font-semibold text-[#BF0D51] underline" onClick={()=>setCriteria(defaultCriteria)}>{w[10]}</button>}
   </div>
   <div className={styles.roomFilters} data-expanded={advanced}>
    {boards.length>0&&<label className={styles.extraFilter}>{w[0]}<HotelSelect value={criteria.board} onChange={e=>update('board',e.target.value)} className={field}><option value="">{w[2]}</option>{boards.map(b=><option key={b} value={b}>{boardLabel(locale,b,b)}</option>)}</HotelSelect></label>}
    {payments.length>0&&<label className={styles.extraFilter}>{w[1]}<HotelSelect value={criteria.payment} onChange={e=>update('payment',e.target.value)} className={field}><option value="">{w[2]}</option>{payments.map(p=><option key={p} value={p}>{paymentLabel(locale,p)}</option>)}</HotelSelect></label>}
    <label className="min-w-0 text-xs font-medium">{words[2]}<HotelSelect value={criteria.sort} onChange={e=>update('sort',e.target.value==='desc'?'desc':'asc')} className={field}><option value="asc">{words[3]}</option><option value="desc">{words[4]}</option></HotelSelect></label>
   </div>
   {all.some(c=>c.complete)&&<div className={styles.extraOptions} data-expanded={advanced}><label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 shrink-0 accent-[#BF0D51]" checked={criteria.complete} onChange={e=>update('complete',e.target.checked)}/>{words[1]}</label></div>}
   <p className="text-xs text-[#576b77]">{words[5]}</p>
  </div>
  {visible.length?visible.map(group=><RoomGroupCard group={group} locale={locale} key={group.key}/>):<div className="rounded-xl border border-[#dce6e9] bg-white p-4"><p role="status" className="text-sm">{w[7]}</p><button type="button" className="mt-2 min-h-11 text-sm font-semibold text-[#BF0D51] underline" onClick={()=>setCriteria(defaultCriteria)}>{w[10]}</button></div>}
 </div>;
}



