'use client';
import {useEffect,useState} from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import hotels from '@/data/travel/bosAlgoSelectHotels.json';
import {getPortalSupabase} from '@/lib/portalSupabase';
import {bosAlgoRateWindow} from '@/lib/travel/bosAlgoRateFeed';
import {promotionKeys,promotionLabel,badgeTextColor,offerTotals,validateCustomLabels,type CustomPromotionLabels,type PromotionKey} from '@/lib/travel/bosAlgoPromotions';

const input='w-full min-h-[42px] rounded-md border border-[#cfd8e3] bg-white px-3 py-2 text-sm text-[#203343]';
const label='grid gap-1 text-xs font-semibold text-[#526272]';
const euro=(minor:number)=>Number.isFinite(minor)?new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(minor/100):'—';
type Saved={hotel_id:string;checkin:string;checkout:string;reference_total_minor:number;sale_total_minor:number;room:string;board:'roomOnly'|'breakfast';free_cancellation_before:string|null;conditions:string;checked_at:string;expires_at:string;evidence:string;verified:boolean;published:boolean;promotions:PromotionKey[];custom_label:string;custom_labels:Partial<CustomPromotionLabels>;bosalgo_detected:boolean;badge_color:string;updated_at:string};
type OfferRow=Saved & {updated_by:string|null};
type OfferInsert=Omit<OfferRow,'updated_at'|'updated_by'> & Partial<Pick<OfferRow,'updated_at'|'updated_by'>>;
type TravelDatabase={public:{Tables:{bosalgo_manual_offers:{Row:OfferRow;Insert:OfferInsert;Update:Partial<OfferInsert>;Relationships:[]}};Views:{};Functions:{};Enums:{};CompositeTypes:{}}};
function travelAdminClient():SupabaseClient<TravelDatabase>{
 return getPortalSupabase() as unknown as SupabaseClient<TravelDatabase>;
}
type Hotel=typeof hotels[number];

function OfferEditor({hotel,saved,window,onSaved}:{hotel:Hotel;saved?:Saved;window:ReturnType<typeof bosAlgoRateWindow>;onSaved:(row:Saved)=>void}){
 const current=saved?.checkin===window.checkin&&saved?.checkout===window.checkout?saved:undefined;
 const [open,setOpen]=useState(false);
 const [unit,setUnit]=useState<'night'|'stay'>('stay');
 const [mode,setMode]=useState<'price'|'percent'>('price');
 const [reference,setReference]=useState(current?String(current.reference_total_minor/100):'');
 const [sale,setSale]=useState(current?String(current.sale_total_minor/100):'');
 const [percent,setPercent]=useState(current?String(Number((100*(current.reference_total_minor-current.sale_total_minor)/current.reference_total_minor).toFixed(2))):'');
 const [promos,setPromos]=useState<PromotionKey[]>(current?.promotions||[]);
 const [custom,setCustom]=useState(current?.custom_label||'');
 const [detected,setDetected]=useState(false);
 const [color,setColor]=useState(current?.badge_color||'#9e0b43');
 const [room,setRoom]=useState(current?.room||'');
 const [board,setBoard]=useState<'roomOnly'|'breakfast'>(current?.board||'roomOnly');
 const [cancellation,setCancellation]=useState(current?.free_cancellation_before||'');
 const [conditions,setConditions]=useState(current?.conditions||'');
 const [evidence,setEvidence]=useState(current?.evidence||'');
 const [verified,setVerified]=useState(false);
 const [hours,setHours]=useState('24');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const totals=offerTotals(reference,sale,percent,unit,mode);
 const active=!!current?.published&&Date.parse(current.expires_at)>Date.now();
 const promoLabel=promos.length?promotionLabel(promos[0],'fr',custom):'';
 function changeUnit(next:'night'|'stay'){
  if(next===unit)return;
  const factor=next==='night'?1/3:3;
  const convert=(v:string)=>v.trim()&&Number.isFinite(Number(v))?String(Number((Number(v)*factor).toFixed(2))):'';
  setReference(convert(reference));setSale(convert(sale));setUnit(next);setVerified(false);setDetected(false);
 }
 function changeMode(next:'price'|'percent'){
  if(next===mode)return;
  if(next==='percent'&&Number.isFinite(totals.percent))setPercent(String(Number(totals.percent.toFixed(2))));
  if(next==='price'&&Number.isFinite(totals.sale))setSale(String(Number((totals.sale/(unit==='night'?300:100)).toFixed(2))));
  setMode(next);setVerified(false);setDetected(false);
 }
 function toggle(key:PromotionKey){setPromos(old=>old.includes(key)?old.filter(p=>p!==key):[...old,key]);}
 async function save(publish:boolean){
  setMessage('');
  if(!totals.valid||!room.trim()){setMessage('Renseigne des prix cohérents et le nom de la chambre.');return;}
  if(promos.includes('custom')&&!custom.trim()){setMessage('Renseigne le libellé personnalisé.');return;}
  if(publish&&(!verified||evidence.trim().length<20)){setMessage('Confirme le contrôle public et renseigne une preuve de vérification (20 caractères minimum).');return;}
  if(publish&&promos[0]==='bosalgo_detected'&&!detected){setMessage('Confirme que ce tarif a effectivement été détecté par BosAlgo™.');return;}
  const now=Date.now();
  const expiry=Math.min(now+Math.min(24,Math.max(1,Number(hours)||24))*3600000,Date.parse(window.checkin+'T00:00:00+03:00'),cancellation?Date.parse(cancellation):Infinity);
  if(expiry<=now){setMessage('La date limite d’annulation ou de séjour est dépassée.');return;}
  setBusy(true);
  try{
   let customLabels:Partial<CustomPromotionLabels>={};
   if(promos.includes('custom')){
    const existing=validateCustomLabels(current?.custom_labels,custom.trim());
    if(existing){customLabels=existing;}else{
     setMessage('Traduction du badge dans les 10 langues…');
     const {data:session}=await getPortalSupabase().auth.getSession();
     if(!session.session?.access_token)throw new Error('Reconnecte-toi au back-office.');
     const response=await fetch('/api/travel/admin/translate-promotion',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.session.access_token},body:JSON.stringify({label:custom.trim()})});
     const result=await response.json().catch(()=>null);
     const translated=validateCustomLabels(result?.labels,custom.trim());
     if(!response.ok||!translated)throw new Error(result?.error||'Traduction indisponible. Réessaie avant de publier.');
     customLabels=translated;
    }
   }
   const {data,error}=await travelAdminClient().from('bosalgo_manual_offers').upsert({hotel_id:hotel.hotelId,checkin:window.checkin,checkout:window.checkout,reference_total_minor:totals.reference,sale_total_minor:totals.sale,room:room.trim(),board,free_cancellation_before:cancellation||null,conditions:conditions.trim(),evidence:evidence.trim(),verified:publish&&verified,published:publish,promotions:promos,custom_label:custom.trim(),custom_labels:customLabels,bosalgo_detected:promos[0]==='bosalgo_detected'&&detected,badge_color:color,checked_at:new Date(now).toISOString(),expires_at:new Date(expiry).toISOString()},{onConflict:'hotel_id'}).select('*').single();
   if(error)throw error;
   onSaved(data as Saved);setVerified(false);setDetected(false);setMessage(publish?'Offre publiée.':'Brouillon enregistré, offre manuelle non publiée.');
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
    <div className="min-w-0 flex-1"><p className="text-xs text-[#687685]">{hotel.city}</p><h3 className="font-semibold text-[#203343]">{hotel.name}</h3><p className="text-xs mt-1">{active?'● Publié':current?'Brouillon / expiré':'Aucun prix saisi'}</p>{active&&<p className="text-sm font-semibold text-[#9e0b43]">{euro(Math.round(current!.sale_total_minor/3))} / nuit</p>}</div>
    <button type="button" onClick={()=>setOpen(!open)} className="rounded-md border border-[#cfd8e3] px-3 py-2 text-sm font-semibold">{open?'Fermer':'Modifier'}</button>
   </div>
   {open&&<div className="grid gap-4 border-t border-[#e7edf2] p-4">
    <div className="grid grid-cols-2 gap-2"><label className={label}>Unité de saisie<select className={input} value={unit} onChange={e=>changeUnit(e.target.value as typeof unit)}><option value="stay">Total 3 nuits</option><option value="night">Par nuit</option></select></label><label className={label}>Calcul de remise<select className={input} value={mode} onChange={e=>changeMode(e.target.value as typeof mode)}><option value="price">Saisir notre prix</option><option value="percent">Saisir le %</option></select></label></div>
    <div className="grid grid-cols-2 gap-2"><label className={label}>Prix public (€)<input className={input} type="number" min=".01" step=".01" value={reference} onChange={e=>{setReference(e.target.value);setVerified(false);setDetected(false);}}/></label>{mode==='price'?<label className={label}>Notre prix (€)<input className={input} type="number" min=".01" step=".01" value={sale} onChange={e=>{setSale(e.target.value);setVerified(false);setDetected(false);}}/></label>:<label className={label}>Remise (%)<input className={input} type="number" min="0" max="99.99" step=".01" value={percent} onChange={e=>{setPercent(e.target.value);setVerified(false);setDetected(false);}}/></label>}</div>
    <fieldset className="grid gap-2"><legend className="mb-2 text-xs font-bold uppercase tracking-wide text-[#526272]">Offres & campagnes</legend><div className="grid grid-cols-2 gap-2">{promotionKeys.map(key=><label key={key} className="flex items-center gap-2 text-xs text-[#203343]"><input type="checkbox" checked={promos.includes(key)} onChange={()=>toggle(key)}/>{promotionLabel(key,'fr')}</label>)}</div>
     {promos.includes('custom')&&<label className={label}>Libellé personnalisé (français, traduit à l’enregistrement)<input className={input} maxLength={40} placeholder="Libellé personnalisé" value={custom} onChange={e=>setCustom(e.target.value)}/></label>}
     {promos[0]==='bosalgo_detected'&&<label className="flex items-start gap-2 text-xs leading-5"><input type="checkbox" checked={detected} onChange={e=>setDetected(e.target.checked)} className="mt-1"/>Je confirme que cette offre a effectivement été détectée par BosAlgo™. Ce badge ne garantit pas le prix jusqu’au paiement.</label>}
     {promos.length>1&&<label className={label}>Badge affiché<select className={input} value={promos[0]} onChange={e=>{const key=e.target.value as PromotionKey;setPromos([key,...promos.filter(p=>p!==key)]);}}>{promos.map(key=><option key={key} value={key}>{promotionLabel(key,'fr',custom)}</option>)}</select></label>}
     <label className="flex items-center gap-3 text-sm">Couleur du badge<input aria-label="Couleur du badge" type="color" value={color} onChange={e=>setColor(e.target.value)} className="h-10 w-16 cursor-pointer"/><span className="text-xs">{color}</span></label>
    </fieldset>
    <div className="rounded-lg border border-[#e0e5ea] p-3"><p className="text-xs font-semibold text-[#687685] mb-2">Aperçu · 3 nuits</p>{promoLabel&&totals.valid&&totals.percent>0&&<span className="inline-block rounded px-2 py-1 text-xs font-bold" style={{backgroundColor:color,color:badgeTextColor(color)}}>{promoLabel}</span>}{totals.valid?<div className="mt-2">{totals.reference>totals.sale&&<p className="text-sm line-through text-[#687685]">{euro(Math.round(totals.reference/3))}</p>}<p className="text-2xl font-bold text-[#9e0b43]">{euro(Math.round(totals.sale/3))}<span className="text-xs font-normal"> / nuit</span></p><p className="text-sm">Total : {euro(totals.sale)} · Remise : {totals.percent.toFixed(2)} %</p></div>:<p className="text-sm text-[#687685]">Aucun prix valide.</p>}<div className="mt-3 rounded bg-[#9e0b43] p-2 text-center text-xs text-white">Vérifier la disponibilité</div></div>
    <details className="rounded-md border border-[#d9e1e8] p-3" open><summary className="cursor-pointer text-sm font-semibold">Conditions & vérification (ⓘ)</summary><div className="mt-3 grid gap-3"><label className={label}>Chambre<input className={input} maxLength={200} value={room} onChange={e=>{setRoom(e.target.value);setVerified(false);setDetected(false);}} placeholder="Nom exact de la chambre"/></label><label className={label}>Repas<select className={input} value={board} onChange={e=>{setBoard(e.target.value as typeof board);setVerified(false);setDetected(false);}}><option value="roomOnly">Sans repas</option><option value="breakfast">Petit-déjeuner inclus</option></select></label><label className={label}>Annulation gratuite avant (laisser vide si non remboursable)<input className={input} type="date" value={cancellation} onChange={e=>{setCancellation(e.target.value);setVerified(false);setDetected(false);}}/></label><label className={label}>Autres conditions<textarea className={input} maxLength={600} value={conditions} onChange={e=>{setConditions(e.target.value);setVerified(false);setDetected(false);}}/></label><label className={label}>Preuve interne du prix public et du prix barré (lien / relevé exact)<textarea className={input} maxLength={1000} value={evidence} onChange={e=>{setEvidence(e.target.value);setVerified(false);setDetected(false);}}/></label><label className={label}>Validité après contrôle (heures, max. 24)<input className={input} type="number" min="1" max="24" value={hours} onChange={e=>setHours(e.target.value)}/></label><label className="flex items-start gap-2 text-xs leading-5"><input type="checkbox" checked={verified} onChange={e=>setVerified(e.target.checked)} className="mt-1"/>Je confirme avoir vérifié les deux prix réellement proposés au public pour le même hôtel, la même chambre, les dates et conditions identiques, taxes et frais obligatoires inclus, sans tarif package. </label></div></details>
    <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={()=>save(false)} className="rounded border border-[#12304a] px-3 py-2 text-sm disabled:opacity-50">Brouillon</button><button type="button" disabled={busy||!verified||!totals.valid||(promos[0]==='bosalgo_detected'&&!detected)} onClick={()=>save(true)} className="rounded bg-[#12304a] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">Publier</button>{current?.published&&<button type="button" disabled={busy} onClick={unpublish} className="rounded border border-[#9e0b43] px-3 py-2 text-sm text-[#9e0b43]">Retirer</button>}</div>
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
 return <section><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#315d7c]">Travel · Administration</p><h1 className="mt-2 text-4xl font-semibold text-[#203343]">BosAlgo™ Select</h1><p className="mt-2 text-sm text-[#526272]">{date(window.checkin)} → {date(window.checkout)} · 3 nuits · 2 adultes · 1 chambre</p></div><button onClick={load} className="rounded border px-4 py-2 text-sm">Actualiser</button></div><p className="mb-5 text-sm text-[#526272]">Saisis les tarifs publics contrôlés, toutes taxes et frais obligatoires inclus. Les prix manuels publiés sont prioritaires et expirent au maximum après 24 h. Les 12 hôtels restent visibles sans prix.</p>{loading?<p role="status">Chargement…</p>:error?<p role="alert" className="text-red-700">{error}</p>:<div className="grid gap-4 xl:grid-cols-2">{hotels.map(hotel=><OfferEditor key={hotel.key+'-'+window.checkin} hotel={hotel} saved={rows.find(r=>r.hotel_id===hotel.hotelId)} window={window} onSaved={row=>setRows(old=>[...old.filter(r=>r.hotel_id!==row.hotel_id),row])}/>)}</div>}</section>;
}
