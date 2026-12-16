'use client';
import {useState,type ReactNode} from 'react';
import type {TravelLocale} from '@/lib/travel/i18n';
import {offerWords,boardLabel,paymentLabel} from './hotelOfferWords';
type Choice={key:string;boards:string[];payments:string[];refundable:boolean;node:ReactNode};
export function HotelOfferComparison({choices,locale}:{choices:Choice[];locale:TravelLocale}){
 const [board,setBoard]=useState(''),[payment,setPayment]=useState(''),[refund,setRefund]=useState(false);
 const w=offerWords[locale];
 const boards=[...new Set(choices.flatMap(c=>c.boards.length&&c.boards.every(b=>b&&b===c.boards[0])?[c.boards[0]]:[]))];
 const payments=[...new Set(choices.flatMap(c=>c.payments))];
 const visible=choices.filter(c=>(!board||c.boards.length>0&&c.boards.every(b=>b===board))&&(!payment||c.payments.includes(payment))&&(!refund||c.refundable));
 return <div>{choices.length>1&&<div className="space-y-3 border-b border-[#dce6e9] bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{w[9]}</p><p role="status" className="text-xs text-[#576b77]">{visible.length} / {choices.length}</p></div><div className="grid min-w-0 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap">{boards.length>0&&<label className="min-w-0 text-xs">{w[0]}<select value={board} onChange={e=>setBoard(e.target.value)} className="mt-1 block min-h-11 w-full max-w-full rounded-lg border bg-white p-2 text-sm"><option value="">{w[2]}</option>{boards.map(b=><option key={b} value={b}>{boardLabel(locale,b,b)}</option>)}</select></label>}{payments.length>0&&<label className="min-w-0 text-xs">{w[1]}<select value={payment} onChange={e=>setPayment(e.target.value)} className="mt-1 block max-w-full rounded-lg border bg-white p-2 text-sm"><option value="">{w[2]}</option>{payments.map(p=><option key={p} value={p}>{paymentLabel(locale,p)}</option>)}</select></label>}{choices.some(c=>c.refundable)&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={refund} onChange={e=>setRefund(e.target.checked)}/>{w[6]}</label>}<button type="button" className="min-h-11 text-start text-sm font-semibold text-[#BF0D51]" onClick={()=>{setBoard('');setPayment('');setRefund(false);}}>{w[10]}</button></div></div>}<div className="divide-y divide-[#dce6e9]">{visible.length?visible.map(c=><div key={c.key}>{c.node}</div>):<p role="status" className="p-4 text-sm">{w[7]}</p>}</div></div>;
}
