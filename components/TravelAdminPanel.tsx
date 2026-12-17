'use client';
import {useEffect,useState} from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import hotels from '@/data/travel/bosAlgoSelectHotels.json';
import {getPortalSupabase} from '@/lib/portalSupabase';
import {bosAlgoRateWindow} from '@/lib/travel/bosAlgoRateFeed';
import {promotionKeys,promotionLabel,badgeTextColor,validateCustomLabels,type CustomPromotionLabels,type PromotionKey} from '@/lib/travel/bosAlgoPromotions';

import {competitorSources,competitorNames,competitorLogos,inputStayMinor,type CompetitorSource} from '@/lib/travel/bosAlgoManualComparison';

const input='w-full min-h-[42px] rounded-md border border-[#cfd8e3] bg-white px-3 py-2 text-sm text-[#203343]';
const label='grid gap-1 text-xs font-semibold text-[#526272]';
const euro=(minor:number)=>Number.isFinite(minor)?new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(minor/100):'—';
type Saved={hotel_id:string;checkin:string;checkout:string;reference_total_minor:number;sale_total_minor:number;expedia_total_minor:number|null;hotels_total_minor:number|null;booking_total_minor:number|null;room:string;board:'roomOnly'|'breakfast'|'unknown';free_cancellation_before:string|null;conditions:string;checked_at:string;expires_at:string;evidence:string;verified:boolean;published:boolean;promotions:PromotionKey[];custom_label:string;custom_labels:Partial<CustomPromotionLabels>;bosalgo_detected:boolean;price_locked_until:string|null;badge_color:string;updated_at:string};
type OfferRow=Saved & {updated_by:string|null};
type OfferInsert=Omit<OfferRow,'updated_at'|'updated_by'> & Partial<Pick<OfferRow,'updated_at'|'updated_by'>>;
type TravelDatabase={public:{Tables:{bosalgo_manual_offers:{Row:OfferRow;Insert:OfferInsert;Update:Partial<OfferInsert>;Relationships:[]}};Views:{};Functions:{};Enums:{};CompositeTypes:{}}};
function travelAdminClient():SupabaseClient<TravelDatabase>{
 return getPortalSupabase() as unknown as SupabaseClient<TravelDatabase>;
}
type Hotel=typeof hotels[number];

function OfferEditor({hotel,saved,window,onSaved}:{hotel:Hotel;saved?:Saved;window:ReturnType<typeof bosAlgoRateWindow>;onSaved:(row:Saved)=>void}){
 const current=saved;
 const stay=current&&Date.parse(current.checkin+'T00:00:00+03:00')>Date.now()?current:window;
 const [open,setOpen]=useState(false);
 const [unit,setUnit]=useState<'night'|'stay'>('stay');
 const [sale,setSale]=useState(current?String(current.sale_total_minor/100):'');
 const [competitors,setCompetitors]=useState<Record<CompetitorSource,string>>(()=>Object.fromEntries(competitorSources.map(source=>[source,current?.[`${source}_total_minor` as const]?String(current[`${source}_total_minor` as const]!/100):''])) as Record<CompetitorSource,string>);
 const [promos,setPromos]=useState<PromotionKey[]>(current?.promotions||[]);
 const [custom,setCustom]=useState(current?.custom_label||'');
 const [lockUntil,setLockUntil]=useState(current?.price_locked_until?new Date(Date.parse(current.price_locked_until)+3*3600000).toISOString().slice(0,16):'');
 const [color,setColor]=useState(current?.badge_color||'#9e0b43');
 const [room,setRoom]=useState(current?.room||'');
 const [board,setBoard]=useState<'roomOnly'|'breakfast'|'unknown'>(current?.board||'unknown');
 const [cancellation,setCancellation]=useState(current?.free_cancellation_before||'');
 const [conditions,setConditions]=useState(current?.conditions||'');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const saleMinor=inputStayMinor(sale,unit);
 const competitorTotals=competitorSources.map(source=>({source,value:inputStayMinor(competitors[source],unit)}));
 const valid=saleMinor!==null&&competitorTotals.every(({source,value})=>!competitors[source].trim()||value!==null);
 const active=!!current?.published&&Date.parse(current.expires_at)>Date.now();
 const lockTime=lockUntil?Date.parse(lockUntil+'+03:00'):NaN;
 const lockActive=Number.isFinite(lockTime)&&lockTime>Date.now();
 const promoLabel=promos.length?promotionLabel(promos[0]==='bosalgo_locked'&&!lockActive?'bosalgo_detected':promos[0],'fr',custom):'';
 function changeUnit(next:'night'|'stay'){
  if(next===unit)return;
  const factor=next==='night'?1/3:3;
  const convert=(v:string)=>v.trim()&&Number.isFinite(Number(v))?String(Number((Number(v)*factor).toFixed(2))):'';
  setSale(convert(sale));setCompetitors(old=>Object.fromEntries(competitorSources.map(source=>[source,convert(old[source])])) as Record<CompetitorSource,string>);setUnit(next);
 }
 function toggle(key:PromotionKey){setPromos(old=>old.includes(key)?old.filter(p=>p!==key):[...old,key]);}
 async function save(publish:boolean){
  setMessage('');
  if(!valid||saleMinor===null){setMessage('Renseigne un tarif Bosphoras valide et des prix concurrents valides, ou laisse-les vides.');return;}
  const now=Date.now();
  const expiry=Date.parse(stay.checkin+'T00:00:00+03:00');
  if(expiry<=now){setMessage('Les dates de séjour sont passées. Actualise la page.');return;}
  setBusy(true);
  try{
   const selectedPromos=promos.filter(key=>key!=='custom'||custom.trim());
   const existing=validateCustomLabels(current?.custom_labels,custom.trim());
   const customLabels:Partial<CustomPromotionLabels>=existing||{};
   const stamp=new Date(now).toISOString();
   const {data,error}=await travelAdminClient().from('bosalgo_manual_offers').upsert({hotel_id:hotel.hotelId,checkin:stay.checkin,checkout:stay.checkout,reference_total_minor:saleMinor,sale_total_minor:saleMinor,expedia_total_minor:inputStayMinor(competitors.expedia,unit),hotels_total_minor:inputStayMinor(competitors.hotels,unit),booking_total_minor:inputStayMinor(competitors.booking,unit),room:room.trim(),board,free_cancellation_before:cancellation||null,conditions:conditions.trim(),evidence:current?.evidence||'',verified:false,published:publish,promotions:selectedPromos,custom_label:custom.trim(),custom_labels:customLabels,bosalgo_detected:selectedPromos.includes('bosalgo_detected'),price_locked_until:selectedPromos.includes('bosalgo_locked')&&lockActive?new Date(lockTime).toISOString():null,badge_color:color,checked_at:stamp,expires_at:new Date(expiry).toISOString()},{onConflict:'hotel_id'}).select('*').single();
   if(error)throw error;
   onSaved(data as Saved);
   const savedMessage=publish?'Offre publiée.':'Brouillon enregistré.';
   setMessage(savedMessage);
   if(selectedPromos.includes('custom')&&!existing){
    try{
     const {data:session}=await getPortalSupabase().auth.getSession();
     if(!session.session?.access_token)throw Error('Session indisponible');
     const response=await fetch('/api/travel/admin/translate-promotion',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.session.access_token},body:JSON.stringify({label:custom.trim()}),signal:AbortSignal.timeout(35000)});
     const result=await response.json().catch(()=>null);
     const translated=validateCustomLabels(result?.labels,custom.trim());
     if(!response.ok||!translated)throw Error('Traduction indisponible');
     const {data:localized,error:localizedError}=await travelAdminClient().from('bosalgo_manual_offers').update({custom_labels:translated}).eq('hotel_id',hotel.hotelId).eq('checked_at',stamp).eq('custom_label',custom.trim()).select('*').maybeSingle();
     if(localizedError)throw localizedError;
     if(localized)onSaved(localized as Saved);
     setMessage(savedMessage+' Badge traduit dans les 10 langues.');
    }catch{setMessage(savedMessage+' Traduction du badge indisponible : le prix reste publié si activé.');}
   }
  }catch(e:any){setMessage(e?.message||'Enregistrement impossible.');}finally{setBusy(false);}
 }
 async function unpublish(){
  setBusy(true);setMessage('');
  try{const {data,error}=await travelAdminClient().from('bosalgo_manual_offers').update({published:false}).eq('hotel_id',hotel.hotelId).select('*').single();if(error)throw error;onSaved(data as Saved);setMessage('Offre manuelle retirée.');}
  catch(e:any){setMessage(e?.message||'Retrait impossible.');}finally{setBusy(false);}
 }
 return <article className="overflow-hidden rounded-xl border border-[#d9e1e8] bg-white">
   <div className="flex gap-3 p-4 items-center">
    <img src={hotel.image} alt="" className="h-20 w-24 rounded-lg object-cover shrink-0"/>
    <div className="min-w-0 flex-1"><p className="text-xs text-[#687685]">{hotel.city}</p><h3 className="font-semibold text-[#203343]">{hotel.name}</h3><p className="text-xs mt-1">{active?'● Publié':current?.published?'Séjour passé':current?'Brouillon':'Aucun prix saisi'}</p>{active&&<p className="text-sm font-semibold text-[#9e0b43]">{euro(Math.round(current!.sale_total_minor/3))} / nuit</p>}</div>
    <button type="button" onClick={()=>setOpen(!open)} className="rounded-md border border-[#cfd8e3] px-3 py-2 text-sm font-semibold">{open?'Fermer':'Modifier'}</button>
   </div>
   {open&&<div className="grid gap-4 border-t border-[#e7edf2] p-4">
    <label className={label}>Unité de saisie<select className={input} value={unit} onChange={e=>changeUnit(e.target.value as typeof unit)}><option value="stay">Total 3 nuits</option><option value="night">Par nuit</option></select></label>
    <div className="grid grid-cols-2 gap-2">{competitorSources.map(source=><label key={source} className={label}>{competitorNames[source]} (€)<input className={input} type="number" min=".01" step=".01" placeholder="Facultatif" value={competitors[source]} onChange={e=>setCompetitors(old=>({...old,[source]:e.target.value}))}/></label>)}<label className={label}>Bosphoras · Notre tarif (€)<input className={input+' border-[#9e0b43]'} type="number" min=".01" step=".01" value={sale} onChange={e=>setSale(e.target.value)}/></label></div>
    <p className="text-xs text-[#526272]">Relève les tarifs au même moment, pour les mêmes dates, chambre, repas, annulation et taxes. Ne saisis que des montants réels et comparables. Conserve les captures de tes recherches.</p>
    <fieldset className="grid gap-2"><legend className="mb-2 text-xs font-bold uppercase tracking-wide text-[#526272]">Offres & campagnes</legend><div className="grid grid-cols-2 gap-2">{promotionKeys.filter(key=>key!=='bosalgo_detected'||promos.includes(key)).map(key=><label key={key} className="flex items-center gap-2 text-xs text-[#203343]"><input type="checkbox" checked={promos.includes(key)} onChange={()=>toggle(key)}/>{promotionLabel(key,'fr')}</label>)}</div>
     {promos.includes('bosalgo_locked')&&<label className={label}>Blocage de prix réellement garanti jusqu’au (heure d’Istanbul)<input className={input} type="datetime-local" value={lockUntil} onChange={e=>setLockUntil(e.target.value)}/><span className="font-normal">Facultatif. Sans garantie effective, le prix reste publiable avec le badge de détection.</span></label>}
     {promos.includes('custom')&&<label className={label}>Libellé personnalisé (français, traduit à l’enregistrement)<input className={input} maxLength={40} placeholder="Libellé personnalisé" value={custom} onChange={e=>setCustom(e.target.value)}/></label>}
     {promos.length>1&&<label className={label}>Badge affiché<select className={input} value={promos[0]} onChange={e=>{const key=e.target.value as PromotionKey;setPromos([key,...promos.filter(p=>p!==key)]);}}>{promos.map(key=><option key={key} value={key}>{promotionLabel(key,'fr',custom)}</option>)}</select></label>}
     <label className="flex items-center gap-3 text-sm">Couleur du badge<input aria-label="Couleur du badge" type="color" value={color} onChange={e=>setColor(e.target.value)} className="h-10 w-16 cursor-pointer"/><span className="text-xs">{color}</span></label>
    </fieldset>
    <div className="rounded-lg border border-[#e0e5ea] p-3"><p className="text-xs font-semibold text-[#687685] mb-2">Aperçu · 3 nuits · {stay.checkin} → {stay.checkout}</p>{promoLabel&&valid&&<span className="inline-block rounded px-2 py-1 text-xs font-bold" style={{backgroundColor:color,color:badgeTextColor(color)}}>{promoLabel}</span>}{valid&&saleMinor!==null?<div className="mt-2">{competitorTotals.map(({source,value})=>value!==null&&<div key={source} className="flex justify-between text-sm py-1"><span className="flex items-center"><img src={competitorLogos[source]} alt={competitorNames[source]} className="h-4 w-24 object-contain object-left" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true;e.currentTarget.classList.add('hidden');const fallback=e.currentTarget.nextElementSibling as HTMLElement|null;if(fallback)fallback.hidden=false;}}/><span hidden>{competitorNames[source]}</span></span><span>{euro(Math.round(value/3))} / nuit</span></div>)}<p className="mt-3 text-xs font-bold text-[#9e0b43]">Bosphoras · Notre tarif</p><p className="text-2xl font-bold text-[#9e0b43]">{euro(Math.round(saleMinor/3))}<span className="text-xs font-normal"> / nuit</span></p><p className="text-sm">Total : {euro(saleMinor)}</p></div>:<p className="text-sm text-[#687685]">Aucun prix valide.</p>}<div className="mt-3 rounded bg-[#9e0b43] p-2 text-center text-xs text-white">Vérifier la disponibilité</div></div>
    <details className="rounded-md border border-[#d9e1e8] p-3"><summary className="cursor-pointer text-sm font-semibold">Conditions facultatives (ⓘ)</summary><div className="mt-3 grid gap-3"><label className={label}>Chambre<input className={input} maxLength={200} value={room} onChange={e=>setRoom(e.target.value)} placeholder="Facultatif"/></label><label className={label}>Repas<select className={input} value={board} onChange={e=>setBoard(e.target.value as typeof board)}><option value="unknown">À confirmer</option><option value="roomOnly">Sans repas</option><option value="breakfast">Petit-déjeuner inclus</option></select></label><label className={label}>Annulation gratuite avant (facultatif)<input className={input} type="date" value={cancellation} onChange={e=>setCancellation(e.target.value)}/></label><label className={label}>Autres conditions<textarea className={input} maxLength={600} value={conditions} onChange={e=>setConditions(e.target.value)}/></label></div></details>
    <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={()=>save(false)} className="rounded border border-[#12304a] px-3 py-2 text-sm disabled:opacity-50">Brouillon</button><button type="button" disabled={busy||!valid} onClick={()=>save(true)} className="rounded bg-[#12304a] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">Publier</button>{current?.published&&<button type="button" disabled={busy} onClick={unpublish} className="rounded border border-[#9e0b43] px-3 py-2 text-sm text-[#9e0b43]">Retirer</button>}</div>
    {message&&<p role="status" className="text-sm text-[#526272]">{message}</p>}
   </div>}
 </article>;
}

export function TravelAdminPanel(){
 const [rows,setRows]=useState<Saved[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const window=bosAlgoRateWindow();
 async function load(){setLoading(true);setError('');const {data,error}=await travelAdminClient().from('bosalgo_manual_offers').select('*');if(error)setError(error.message);else setRows((data||[]) as Saved[]);setLoading(false);}
 useEffect(()=>{void load();},[]);
 const date=(v:string)=>new Intl.DateTimeFormat('fr-FR',{dateStyle:'full',timeZone:'UTC'}).format(new Date(v));
 return <section><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#315d7c]">Travel · Administration</p><h1 className="mt-2 text-4xl font-semibold text-[#203343]">BosAlgo™ Select</h1><p className="mt-2 text-sm text-[#526272]">{date(window.checkin)} → {date(window.checkout)} · 3 nuits · 2 adultes · 1 chambre</p></div><button onClick={load} className="rounded border px-4 py-2 text-sm">Actualiser</button></div><p className="mb-5 text-sm text-[#526272]">Saisis tes prix et publie directement. Les offres manuelles restent affichées jusqu’à leur retrait ou jusqu’au début du séjour concerné. Vérifie régulièrement les tarifs publics, à conditions identiques. Les autres informations sont facultatives.</p>{loading?<p role="status">Chargement…</p>:error?<p role="alert" className="text-red-700">{error}</p>:<div className="grid gap-4 xl:grid-cols-2">{hotels.map(hotel=><OfferEditor key={hotel.key+'-'+window.checkin} hotel={hotel} saved={rows.find(r=>r.hotel_id===hotel.hotelId)} window={window} onSaved={row=>setRows(old=>[...old.filter(r=>r.hotel_id!==row.hotel_id),row])}/>)}</div>}</section>;
}
