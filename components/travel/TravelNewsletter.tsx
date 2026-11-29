'use client';
import {useState,type FormEvent} from 'react';
import {Mail} from 'lucide-react';
import type {TravelLocale} from '@/lib/travel/i18n';
import {newsletterCopy,NEWSLETTER_CONSENT_VERSION} from '@/lib/travel/newsletterCopy';
export function TravelNewsletter({locale,privacyHref}:{locale:TravelLocale;privacyHref:string}){
 const [state,setState]=useState<'idle'|'sending'|'pending'|'error'>('idle');
 const t=newsletterCopy[locale];
 // A real form is never displayed unless operations have explicitly enabled it after end-to-end tests.
 if(process.env.NEXT_PUBLIC_TRAVEL_NEWSLETTER_ENABLED!=='true')return null;
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(state==='sending')return;const form=e.currentTarget;const data=new FormData(form);setState('sending');
  try{const r=await fetch('/api/travel-newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'subscribe',email:data.get('email'),consent:data.get('consent')==='yes',website:data.get('website'),locale,version:NEWSLETTER_CONSENT_VERSION})});if(!r.ok)throw Error();setState('pending');form.reset();}catch{setState('error');}}
 return <section lang={locale} dir={locale==='ar'?'rtl':'ltr'} aria-labelledby="travel-newsletter-title" className="mb-10 rounded-2xl border border-[#eadce4] bg-white px-5 py-6 sm:p-8">
  <div className="grid items-start gap-5 md:grid-cols-[1fr_1.25fr] md:gap-10">
   <div><Mail size={27} className="mb-3 text-[#BF0D51]" aria-hidden="true"/><h2 id="travel-newsletter-title" className="text-xl font-semibold text-[#161616] sm:text-2xl">{t.title}</h2><p className="mt-2 text-sm leading-6 text-[#607684]">{t.intro}</p></div>
   <form onSubmit={submit} className="space-y-3"><label htmlFor="travel-newsletter-email" className="sr-only">{t.email}</label><div className="flex flex-col gap-2 sm:flex-row"><input type="email" name="email" id="travel-newsletter-email" maxLength={254} autoComplete="email" required placeholder={t.email} className="min-h-12 min-w-0 flex-1 rounded-lg border border-[#dce4e9] px-3 text-sm text-[#161616] focus-visible:outline focus-visible:outline-[#BF0D51]"/><button type="submit" disabled={state==='sending'} className="min-h-12 rounded-lg bg-[#BF0D51] px-5 text-sm font-semibold text-white hover:bg-[#9E0B43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0D51] disabled:opacity-60">{t.submit}</button></div>
   <div className="absolute -left-[10000px]" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off"/></div>
   <label className="flex items-start gap-2 text-xs leading-5 text-[#526878]"><input className="mt-1 h-4 w-4 shrink-0 accent-[#BF0D51]" type="checkbox" name="consent" value="yes" required/>{t.consent}</label>
   <a href={privacyHref} className="text-xs text-[#9E0B43] underline">{t.privacy}</a>
   <p role="status" aria-live="polite" className="text-sm text-[#526878]">{state==='pending'?t.pending:state==='error'?t.error:''}</p></form>
  </div>
 </section>;
}
