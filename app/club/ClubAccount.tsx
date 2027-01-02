'use client';
import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react';
import {createClient,type Session} from '@supabase/supabase-js';
import Link from 'next/link';
import type {TravelLocale} from '@/lib/travel/i18n';
import {clubCopy,clubHref} from './copy';
import {clubAccountCopy} from './accountCopy';
import {ClubStayReturn,getClubStayHref} from '@/components/travel/ClubStayReturn';
import {clubTravelWords} from '@/components/travel/clubTravelWords';
import {canResumeClubStay} from '@/lib/travel/clubStayResume';
import {clubCountryCurrencies} from '@/lib/club/countryCurrencies';
type Config={url:string;publishableKey:string;signupAllowed:boolean;mode:'preview'|'production';salesOpen:boolean};
type Member={email:string;memberNumber:string;status:string;startsAt:string|null;endsAt:string|null};
const button='inline-flex min-h-12 items-center justify-center rounded-xl bg-[#BF0D51] px-5 py-3 text-sm font-semibold text-white hover:bg-[#9E0B43] disabled:opacity-50';
const billingLabels:Record<string,string>={fr:'Je confirme mon pays de facturation :',en:'I confirm my billing country:',tr:'Fatura ülkemi onaylıyorum:',ar:'أؤكد بلد الفوترة:',ru:'Подтверждаю страну выставления счета:',de:'Ich bestätige mein Rechnungsland:',es:'Confirmo mi país de facturación:',it:'Confermo il paese di fatturazione:',pt:'Confirmo o meu país de faturação:',zh:'我确认账单所在国家或地区：'};
const field='w-full rounded-xl border border-[#dde6eb] bg-white px-4 py-3 text-base focus-visible:outline-[#BF0D51]';
// Temporary passwordless fallback restricted to the existing shared Preview, never production.
const clubPreviewLoginUrl='https://bosphoras-git-preview-club-ux-20261225-cihans-projects-effb03c3.vercel.app/club/dashboard';
const previewLinkCopy={fr:{send:'Recevoir un lien de connexion par e-mail',sent:'Vérifie ta boîte de réception. Ouvre le lien de connexion dans ce navigateur.',failed:'Le lien n’a pas pu être envoyé. Réessaie dans une minute.'},en:{send:'Email me a sign-in link',sent:'Check your inbox and open the sign-in link in this browser.',failed:'The link could not be sent. Try again in a minute.'}};
export default function ClubAccount({config,activate,checkout,locale,billingCountry}:{config:Config|null;activate:boolean;checkout?:{amount:number;currency:string;label:string;country?:string|null};locale:TravelLocale;billingCountry?:string|null}){
 const t=clubAccountCopy[locale];const w=clubTravelWords[locale];const c=clubCopy[locale];
 const labels:Record<string,string>={free:c.free,active:t.active,expired:t.expired,suspended:t.suspended,refunded:t.refunded};
 const errors:Record<string,string>={invalid:t.invalid,rate_limited:t.rate,already_active:t.already,unauthorized:t.unauthorized,unavailable:t.unavailable,disabled:t.disabled};
 const client=useMemo(()=>config?createClient(config.url,config.publishableKey,{auth:{storageKey:'bosphoras-club-'+config.mode+'-session',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null,[config]);
 const [session,setSession]=useState<Session|null>(null);
 const [ready,setReady]=useState(!client);
 const [linkAvailable,setLinkAvailable]=useState(false);
 const [linkMode,setLinkMode]=useState(false);
 const linkCopy=locale==='fr'?previewLinkCopy.fr:previewLinkCopy.en;
 const [member,setMember]=useState<Member|null>(null);
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [signup,setSignup]=useState(false);
 const [code,setCode]=useState('');
 const [countryConfirmed,setCountryConfirmed]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [payment,setPayment]=useState('');
 const [resumeRequested,setResumeRequested]=useState(false);
 const resumed=useRef(false);
 const refreshSeq=useRef(0);
 useEffect(()=>{
  const q=new URLSearchParams(window.location.search);
  setPayment(q.get('payment')||'');
  setLinkAvailable(config?.mode==='preview'&&window.location.origin===new URL(clubPreviewLoginUrl).origin);
  setResumeRequested(q.get('resumeStay')==='1'||q.get('payment')==='return');
 },[]);
 async function refresh(token:string,quiet=false){
  const seq=++refreshSeq.current;
  if(!quiet)setMember(null);
  try{const r=await fetch('/api/club/member',{headers:{authorization:'Bearer '+token},cache:'no-store'});
   const data=await r.json();
   if(seq!==refreshSeq.current)return;
   if(r.ok)setMember(data);else{setMember(null);if(!quiet)setMessage(errors[data.error]||errors.unavailable);}
  }catch{if(seq===refreshSeq.current&&!quiet)setMessage(errors.unavailable);}
 }
 useEffect(()=>{
  if(!client)return;
  let mounted=true;
  client.auth.getSession().then(({data})=>{if(mounted){setSession(data.session);setReady(true);}});
  const {data}=client.auth.onAuthStateChange((_event,s)=>{if(mounted){setSession(s);setReady(true);}});
  return ()=>{mounted=false;data.subscription.unsubscribe();};
 },[client]);
 useEffect(()=>{
  if(session?.access_token)void refresh(session.access_token);
  else{++refreshSeq.current;setMember(null);}
  return ()=>{++refreshSeq.current;};
 },[session?.access_token]);
 // Stripe's redirect is not proof of payment. Wait for the server-verified membership.
 const active=canResumeClubStay(member);
 useEffect(()=>{
  if(payment!=='return'||!session?.access_token||active)return;
  const token=session.access_token;
  let stopped=false;let count=0;let timer:ReturnType<typeof setTimeout>;
  const tick=async()=>{if(stopped||count++>=8)return;await refresh(token,true);if(!stopped&&count<8)timer=setTimeout(tick,2500);};
  timer=setTimeout(tick,2500);
  return ()=>{stopped=true;clearTimeout(timer);};
 },[payment,session?.access_token,active]);
 useEffect(()=>{
  if(!resumeRequested||payment==='cancel'||!session?.access_token||!active||resumed.current)return;
  const href=getClubStayHref(locale);
  if(href){resumed.current=true;window.location.replace(href);}
 },[resumeRequested,payment,session?.access_token,active,locale]);
 async function login(e:FormEvent){
  e.preventDefault();if(!client)return;
  setBusy(true);setMessage('');
  try{
   if(linkMode&&linkAvailable&&config?.mode==='preview'&&window.location.origin===new URL(clubPreviewLoginUrl).origin){
    const {error}=await client.auth.signInWithOtp({email:email.trim(),options:{shouldCreateUser:false,emailRedirectTo:clubPreviewLoginUrl}});
    setMessage(error?linkCopy.failed:linkCopy.sent);
   }else if(signup&&config?.signupAllowed){const {error}=await client.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+clubHref(activate?'/club/activate':'/club/dashboard',locale)+(resumeRequested?'&resumeStay=1':''),data:config.mode==='production'?{signup_source:'bosphoras_club_v1'}:undefined}});
    setMessage(error?t.signupError:t.confirmEmail);}
   else{const {error}=await client.auth.signInWithPassword({email:email.trim(),password});if(error)setMessage(t.loginError);}
  }catch{setMessage(errors.unavailable);}finally{setBusy(false);}
 }
 async function redeem(e:FormEvent){
  e.preventDefault();if(!session||!config?.salesOpen)return;setBusy(true);setMessage('');
  try{const r=await fetch('/api/club/member',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session.access_token},body:JSON.stringify({code})});
   const d=await r.json();if(r.ok){setCode('');setMessage(config?.mode==='production'?labels.active:t.activated);await refresh(session.access_token);}else setMessage(errors[d.error]||errors.unavailable);
  }catch{setMessage(errors.unavailable);}finally{setBusy(false);}
 }
 async function buy(){
  if(!session||!checkout||busy||(config?.mode==='production'&&!countryConfirmed))return;setBusy(true);setMessage('');
  try{const r=await fetch('/api/club/checkout',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session.access_token},body:JSON.stringify({amount:checkout.amount,currency:checkout.currency,country:checkout.country,confirmed:countryConfirmed,locale})});const d=await r.json();if(r.ok&&typeof d.url==='string'&&new URL(d.url).origin==='https://checkout.stripe.com'){window.location.assign(d.url);return;}setMessage(d.error==='price_changed'?t.priceChanged:d.error==='checkout_expired'?t.checkoutExpired:d.error==='pending_review'?t.pendingReview:errors[d.error]||errors.unavailable);}catch{setMessage(errors.unavailable);}finally{setBusy(false);}
 }
 const names=new Intl.DisplayNames([locale],{type:'region'});
 const countries=Object.keys(clubCountryCurrencies).map(code=>({code,name:names.of(code)??code})).sort((a,b)=>a.name.localeCompare(b.name,locale));
 const title=activate?c.activate:c.dashboard;
 return <main className="min-h-[65vh] bg-[#FAF8F9] px-5 py-10 text-[#172c3c] md:py-16"><div className="mx-auto max-w-lg rounded-2xl border border-[#e2e9ee] bg-white p-6 sm:p-8">
 <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
 {!config?<div className="mt-5 space-y-4"><p className="leading-relaxed text-[#637782]">{t.preparing}</p><Link href={clubHref("/club",locale)} className={button}>{t.back}</Link></div>:!ready?<p className="mt-5 text-[#637782]">{t.loading}</p>:!session?<form onSubmit={login} className="mt-6 space-y-4">
 <p className="text-sm text-[#637782]">{activate?(config.salesOpen?w[5]:w[3]):config.mode==='preview'?t.testOnly:'Bosphoras Club™'}</p>
 <label className="block text-sm font-semibold">{t.email}<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className={field+' mt-2'}/></label>
 {!linkMode&&<label className="block text-sm font-semibold">{t.password}<input type="password" autoComplete={signup?'new-password':'current-password'} required minLength={signup?12:undefined} value={password} onChange={e=>setPassword(e.target.value)} className={field+' mt-2'}/></label>}
 <button disabled={busy} className={button+' w-full'}>{linkMode?linkCopy.send:signup?t.create:t.signIn}</button>{linkAvailable&&!signup&&<button type="button" className="text-sm font-semibold text-[#BF0D51]" onClick={()=>{setLinkMode(!linkMode);setMessage('');}}>{linkMode?t.signIn:linkCopy.send}</button>}{config.signupAllowed&&<button type="button" className="text-sm font-semibold text-[#BF0D51]" onClick={()=>{setSignup(!signup);setMessage('');}}>{signup?t.existing:t.newAccount}</button>}
 <a href="mailto:contact@bosphoras.com" className="block text-sm font-semibold text-[#BF0D51]">{w[7]}</a><ClubStayReturn locale={locale} label={t.search} className="block text-sm font-semibold text-[#BF0D51]"/></form>:<div className="mt-6 space-y-5">
 {member&&<div className="rounded-xl bg-[#FAF8F9] p-4"><p className="text-xs text-[#637782]">{t.status}</p><p className="mt-1 text-xl font-bold text-[#BF0D51]">{labels[member.status]||t.unavailable}</p><p className="mt-3 break-words text-sm">{member.email}</p>{member.endsAt&&<p className="mt-2 text-sm text-[#637782]">{t.expires} : {new Date(member.endsAt).toLocaleDateString(locale)}</p>}{member.startsAt&&<p className="mt-1 text-sm text-[#637782]">{t.starts} : {new Date(member.startsAt).toLocaleDateString(locale)}</p>}<p className="mt-3 break-all text-xs text-[#637782]">{t.number} : {member.memberNumber}</p></div>}
 {!activate&&config.mode==='production'&&config.salesOpen&&member&&['free','expired','refunded'].includes(member.status)&&<label className="block text-sm font-semibold">{billingLabels[locale]}<select className={field+' mt-2'} value={billingCountry??''} onChange={e=>{const url=new URL(window.location.href);url.searchParams.set('billingCountry',e.target.value);window.location.assign(url.toString());}}><option value="" disabled>—</option>{countries.map(country=><option key={country.code} value={country.code}>{country.name}</option>)}</select></label>}
 {!activate&&payment!=='return'&&checkout&&member&&['free','expired','refunded'].includes(member.status)&&<div className="rounded-xl border border-[#e2e9ee] p-4"><p className="font-bold">{c.annualFee} · {checkout.label} {c.year}</p><p className="mt-2 text-sm text-[#637782]">{config.mode==='production'?c.renewal:t.payInfo}</p>{config.mode==='production'&&checkout.country&&<label className="mt-3 flex items-start gap-2 text-sm text-[#172c3c]"><input type="checkbox" checked={countryConfirmed} onChange={e=>setCountryConfirmed(e.target.checked)} className="mt-1"/><span>{billingLabels[locale]} {new Intl.DisplayNames([locale],{type:'region'}).of(checkout.country)}</span></label>}<button type="button" disabled={busy||(config.mode==='production'&&!countryConfirmed)} className={button+' mt-3 w-full'} onClick={()=>void buy()}>{config.mode==='production'?c.join:t.pay}</button></div>}
 {payment==='return'&&member?.status!=='active'&&<p role="status" className="rounded-lg bg-[#FFF2F6] p-3 text-sm">{t.pendingReview}</p>}
 {session&&<button type="button" className="text-sm font-semibold text-[#BF0D51]" onClick={()=>void refresh(session.access_token)}>{t.refresh}</button>}
 {activate&&config.salesOpen&&member&&member.status!=='active'?<form onSubmit={redeem} className="space-y-3"><label className="block text-sm font-semibold">{t.code}<input value={code} onChange={e=>setCode(e.target.value)} required maxLength={64} autoComplete="off" autoCapitalize="characters" spellCheck={false} className={field+' mt-2'}/></label><button disabled={busy} className={button+' w-full'}>{c.activate}</button><p className="text-xs text-[#637782]">{t.external}</p></form>:null}
 <div className="flex flex-wrap gap-3">{!activate&&config.salesOpen&&member?.status!=='active'&&<Link href={clubHref("/club/activate",locale)+(resumeRequested?'&resumeStay=1':'')} className={button}>{c.activate}</Link>}{activate&&<Link href={clubHref("/club/dashboard",locale)} className="text-sm font-semibold text-[#BF0D51]">{c.dashboard}</Link>}<ClubStayReturn locale={locale} label={t.search} className={member?.status==='active'?button:'text-sm font-semibold text-[#BF0D51]'}/></div>
 {activate&&!config.salesOpen&&<p role="status" className="text-sm text-[#637782]">{w[3]} <a href="mailto:contact@bosphoras.com" className="font-semibold underline">{w[7]}</a></p>}
 <p className="text-xs text-[#637782]">{config.mode==='production'&&config.salesOpen?null:t.noBooking}</p><button type="button" className="text-sm text-[#637782] underline" onClick={async()=>{await client?.auth.signOut();setMember(null);setMessage('');}}>{t.logout}</button>
 </div>}
 {message&&<p role="status" className="mt-4 rounded-lg bg-[#FFF2F6] p-3 text-sm text-[#172c3c]">{message}</p>}
 </div></main>;
}

