'use client';
import {useEffect,useMemo,useState,type FormEvent} from 'react';
import {createClient,type Session} from '@supabase/supabase-js';
import Link from 'next/link';
type Config={url:string;publishableKey:string};
type Member={email:string;memberNumber:string;status:string;startsAt:string|null;endsAt:string|null};
const button='inline-flex min-h-12 items-center justify-center rounded-xl bg-[#BF0D51] px-5 py-3 text-sm font-semibold text-white hover:bg-[#9E0B43] disabled:opacity-50';
const field='w-full rounded-xl border border-[#dde6eb] bg-white px-4 py-3 text-base focus-visible:outline-[#BF0D51]';
const labels:Record<string,string>={free:'Gratuit',active:'Premium actif',expired:'Expiré',suspended:'Suspendu',refunded:'Remboursé'};
const errors:Record<string,string>={invalid:'Code non valide ou déjà utilisé.',rate_limited:'Trop de tentatives. Réessayez plus tard.',already_active:'Votre adhésion est déjà active.',unauthorized:'Reconnectez-vous pour continuer.',unavailable:'Service temporairement indisponible.',disabled:'Service en préparation.'};
export default function ClubAccount({config,activate,checkout}:{config:Config|null;activate:boolean;checkout?:{amount:number;currency:string;label:string}}){
 const client=useMemo(()=>config?createClient(config.url,config.publishableKey,{auth:{storageKey:'bosphoras-club-test-session',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null,[config]);
 const [session,setSession]=useState<Session|null>(null);
 const [ready,setReady]=useState(!client);
 const [member,setMember]=useState<Member|null>(null);
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [signup,setSignup]=useState(false);
 const [code,setCode]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 async function refresh(token:string){
  setMember(null);
  try{const r=await fetch('/api/club/member',{headers:{authorization:'Bearer '+token},cache:'no-store'});
  const data=await r.json();if(r.ok)setMember(data);else setMessage(errors[data.error]||errors.unavailable);}
  catch{setMessage(errors.unavailable);}
 }
 useEffect(()=>{
  if(!client)return;
  let mounted=true;
  client.auth.getSession().then(({data})=>{if(mounted){setSession(data.session);setReady(true);}});
  const {data}=client.auth.onAuthStateChange((_event,s)=>{if(mounted){setSession(s);setReady(true);}});
  return ()=>{mounted=false;data.subscription.unsubscribe();};
 },[client]);
 useEffect(()=>{if(session?.access_token)void refresh(session.access_token);else setMember(null);},[session?.access_token]);
 async function login(e:FormEvent){
  e.preventDefault();if(!client)return;
  setBusy(true);setMessage('');
  try{
   if(signup){const {error}=await client.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+'/club/dashboard'}});
    setMessage(error?'Impossible de créer le compte. Vérifiez vos informations.':'Consultez votre boîte e-mail pour confirmer votre inscription.');}
   else{const {error}=await client.auth.signInWithPassword({email:email.trim(),password});if(error)setMessage('Identifiants incorrects ou e-mail non confirmé.');}
  }catch{setMessage(errors.unavailable);}finally{setBusy(false);}
 }
 async function redeem(e:FormEvent){
  e.preventDefault();if(!session)return;setBusy(true);setMessage('');
  try{const r=await fetch('/api/club/member',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session.access_token},body:JSON.stringify({code})});
   const d=await r.json();if(r.ok){setCode('');setMessage('Votre pass a été activé dans l’environnement de test.');await refresh(session.access_token);}else setMessage(errors[d.error]||errors.unavailable);
  }catch{setMessage(errors.unavailable);}finally{setBusy(false);}
 }
 async function buy(){
  if(!session||!checkout||busy)return;setBusy(true);setMessage('');
  try{const r=await fetch('/api/club/checkout',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session.access_token},body:JSON.stringify({amount:checkout.amount,currency:checkout.currency})});const d=await r.json();if(r.ok&&typeof d.url==='string'&&new URL(d.url).hostname==='checkout.stripe.com'){window.location.assign(d.url);return;}setMessage(d.error==='price_changed'?'Le tarif a changé. Actualisez la page avant de continuer.':d.error==='checkout_expired'?'Session expirée. Vous pouvez réessayer.':d.error==='pending_review'?'Un paiement est en cours de vérification.':errors[d.error]||errors.unavailable);}catch{setMessage(errors.unavailable);}finally{setBusy(false);}
 }
 const title=activate?'Activer mon pass':'Mon espace Club';
 return <main className="min-h-[65vh] bg-[#FAF8F9] px-5 py-10 text-[#172c3c] md:py-16"><div className="mx-auto max-w-lg rounded-2xl border border-[#e2e9ee] bg-white p-6 sm:p-8">
 <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
 {!config?<div className="mt-5 space-y-4"><p className="leading-relaxed text-[#637782]">L’espace membre est en préparation. La création de comptes et l’activation des pass seront ouvertes après validation de l’environnement de test.</p><Link href="/club" className={button}>Retour au Club</Link></div>:!ready?<p className="mt-5 text-[#637782]">Chargement…</p>:!session?<form onSubmit={login} className="mt-6 space-y-4">
 <p className="text-sm text-[#637782]">Environnement de test uniquement.</p>
 <label className="block text-sm font-semibold">Adresse e-mail<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className={field+' mt-2'}/></label>
 <label className="block text-sm font-semibold">Mot de passe<input type="password" autoComplete={signup?'new-password':'current-password'} required minLength={12} value={password} onChange={e=>setPassword(e.target.value)} className={field+' mt-2'}/></label>
 <button disabled={busy} className={button+' w-full'}>{signup?'Créer mon compte':'Me connecter'}</button><button type="button" className="text-sm font-semibold text-[#BF0D51]" onClick={()=>{setSignup(!signup);setMessage('');}}>{signup?'Déjà membre ? Me connecter':'Créer un compte gratuitement'}</button>
 </form>:<div className="mt-6 space-y-5">
 {member&&<div className="rounded-xl bg-[#FAF8F9] p-4"><p className="text-xs text-[#637782]">Statut de l’adhésion</p><p className="mt-1 text-xl font-bold text-[#BF0D51]">{labels[member.status]||'Indisponible'}</p><p className="mt-3 break-words text-sm">{member.email}</p>{member.endsAt&&<p className="mt-2 text-sm text-[#637782]">Expiration : {new Date(member.endsAt).toLocaleDateString('fr-FR')}</p>}{member.startsAt&&<p className="mt-1 text-sm text-[#637782]">Activation : {new Date(member.startsAt).toLocaleDateString('fr-FR')}</p>}<p className="mt-3 break-all text-xs text-[#637782]">N° membre : {member.memberNumber}</p></div>}
 {!activate&&checkout&&member&&['free','expired','refunded'].includes(member.status)&&<div className="rounded-xl border border-[#e2e9ee] p-4"><p className="font-bold">Adhésion Club · {checkout.label} / an</p><p className="mt-2 text-sm text-[#637782]">Paiement unique en mode test. Aucun prélèvement réel. Activation après confirmation Stripe.</p><button type="button" disabled={busy} className={button+' mt-3 w-full'} onClick={()=>void buy()}>Payer et rejoindre le Club (test)</button></div>}
 {activate&&member&&member.status!=='active'?<form onSubmit={redeem} className="space-y-3"><label className="block text-sm font-semibold">Code d’activation Bosphoras<input value={code} onChange={e=>setCode(e.target.value)} required maxLength={64} autoComplete="off" autoCapitalize="characters" spellCheck={false} className={field+' mt-2'}/></label><button disabled={busy} className={button+' w-full'}>Activer mon pass</button><p className="text-xs text-[#637782]">Les codes Bosphoras distribués par un partenaire peuvent être activés ici. Les codes externes nécessitent une validation préalable.</p></form>:null}
 <div className="flex flex-wrap gap-3">{!activate&&member?.status!=='active'&&<Link href="/club/activate" className={button}>Activer mon pass</Link>}{activate&&<Link href="/club/dashboard" className="text-sm font-semibold text-[#BF0D51]">Mon espace Club</Link>}<Link href="/travel" className="text-sm font-semibold text-[#BF0D51]">Rechercher un hôtel</Link></div>
 <p className="text-xs text-[#637782]">Préversion : aucune remise réelle ni historique de réservations connecté.</p><button type="button" className="text-sm text-[#637782] underline" onClick={async()=>{await client?.auth.signOut();setMember(null);setMessage('');}}>Me déconnecter</button>
 </div>}
 {message&&<p role="status" className="mt-4 rounded-lg bg-[#FFF2F6] p-3 text-sm text-[#172c3c]">{message}</p>}
 </div></main>;
}
