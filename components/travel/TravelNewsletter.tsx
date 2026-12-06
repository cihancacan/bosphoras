'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import Image from 'next/image';
import {ArrowRight,Check,CheckCircle2,Mail,X} from 'lucide-react';
import {travelText,type TravelLocale} from '@/lib/travel/i18n';
import {bookingCollectionPath} from '@/lib/travel/collectionPresentation';
import {newsletterCopy,NEWSLETTER_CONSENT_VERSION} from '@/lib/travel/newsletterCopy';
import {newsletterUx} from '@/lib/travel/newsletterUx';
import {newsletterMailCopy} from '@/lib/travel/newsletterMail';
import styles from './TravelNewsletter.module.css';
type State='idle'|'sending'|'sent'|'received'|'deferred'|'preview'|'error';
const mask='/images/brand/logo-bosphoras-mask-layer.png';
const previewLiveLabel:Record<TravelLocale,string>={fr:"S’inscrire sur le site en ligne",en:"Subscribe on the live site",tr:"Canlı sitede abone olun",de:"Auf der Live-Website anmelden",es:"Suscribirse en el sitio oficial",it:"Iscriviti sul sito ufficiale",pt:"Inscreva-se no site oficial",ru:"Подписаться на основном сайте",ar:"اشترك على الموقع الرسمي",zh:"前往正式网站订阅"};
function Mask({motion}:{motion:boolean}){return <span aria-hidden="true" className={styles.maskStage} data-flight={motion?'true':'false'}><span className={styles.mask}><Image src={mask} width={327} height={147} alt="" unoptimized className={styles.maskStatic}/><span className={styles.left}><Image src={mask} width={327} height={147} alt="" unoptimized/></span><span className={styles.right}><Image src={mask} width={327} height={147} alt="" unoptimized/></span></span></span>;}
export function TravelNewsletter({locale,privacyHref}:{locale:TravelLocale;privacyHref:string}){
 const [state,setState]=useState<State>('idle');
 const [closed,setClosed]=useState(false);
 const [address,setAddress]=useState('');
 const [compact,setCompact]=useState(false);
 const resultRef=useRef<HTMLDivElement>(null);
 const inFlight=useRef(false);
 const t=newsletterCopy[locale],u=newsletterUx[locale];
 const success=state==='sent'||state==='received';
 useEffect(()=>{if(!success)return;resultRef.current?.focus({preventScroll:true});const timer=window.setTimeout(()=>setCompact(true),6000);return()=>window.clearTimeout(timer);},[success]);
 const enabled=process.env.NEXT_PUBLIC_TRAVEL_NEWSLETTER_ENABLED==='true';
 const previewDisplayOnly=!enabled&&process.env.NEXT_PUBLIC_VERCEL_ENV==='preview';
 if((!enabled&&!previewDisplayOnly)||closed)return null;
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(previewDisplayOnly||inFlight.current)return;const form=e.currentTarget,data=new FormData(form);
  inFlight.current=true;setState('sending');setAddress(String(data.get('email')||'').trim());
  const started=Date.now();
  try{
   const r=await fetch('/api/travel-newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'subscribe',email:data.get('email'),consent:data.get('consent')==='yes',website:data.get('website'),locale,version:NEWSLETTER_CONSENT_VERSION})});
   const body=await r.json().catch(()=>null);
   // Give the short send animation time to be seen without delaying the request.
   const remaining=Math.max(0,900-(Date.now()-started));if(remaining)await new Promise(resolve=>window.setTimeout(resolve,remaining));
   if(r.ok&&(body?.code==='sent'||body?.code==='received')){setState(body.code);form.reset();}
   else if(body?.code==='preview_email_only')setState('preview');
   else if(body?.code==='deferred')setState('deferred');
   else setState('error');
  }catch{setState('error');}finally{inFlight.current=false;}
 }
 return <section lang={travelText(locale).hreflang} dir={locale==='ar'?'rtl':'ltr'} aria-labelledby="travel-newsletter-title" className={styles.panel} data-state={state} data-compact={compact?'true':'false'}>
 {success?<div className={styles.success} ref={resultRef} tabIndex={-1} role="status" aria-live="polite">
   <Mask motion={!compact}/><div className={styles.successCopy}><CheckCircle2 className={styles.check} size={27} aria-hidden="true"/><h2 id="travel-newsletter-title">{state==='sent'?u.sent:u.received}</h2><p>{u.next}</p>{!compact&&state==='sent'&&<p className={styles.detail}><span dir="ltr">{address}</span> · {u.checkSpam}</p>}</div>
   <button type="button" className={styles.close} aria-label={u.close} onClick={()=>setClosed(true)}><X size={20}/></button>
 </div>:<div className={styles.layout}>
  <div className={styles.intro}><Mask motion={state==='sending'}/><div className={styles.eyebrow}>BOSPHORAS · TRAVEL</div><h2 id="travel-newsletter-title">{u.headline}</h2><p>{u.intro}</p><div className={styles.benefits}>{u.benefits.map(item=><span key={item}><Check size={14} aria-hidden="true"/>{item}</span>)}</div></div>
  <form onSubmit={submit} className={styles.form} aria-busy={state==='sending'}>
   <label htmlFor="travel-newsletter-email" className={styles.label}>{t.title}</label>
   <div className={styles.field}><Mail size={19} aria-hidden="true"/><input id="travel-newsletter-email" name="email" type="email" maxLength={254} autoComplete="email" required placeholder={t.email} disabled={previewDisplayOnly||state==='sending'}/></div>
   {previewDisplayOnly?<a href={'https://www.bosphoras.com'+bookingCollectionPath(locale)+'#travel-newsletter-title'} className={styles.submit}>{previewLiveLabel[locale]}<ArrowRight size={18} aria-hidden="true"/></a>:<button type="submit" className={styles.submit} disabled={state==='sending'}>{state==='sending'?u.sending:t.submit}<ArrowRight size={18} aria-hidden="true"/></button>}
   <div className="absolute -left-[10000px]" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off"/></div>
   <label className={styles.consent}><input type="checkbox" name="consent" value="yes" required disabled={previewDisplayOnly||state==='sending'}/><span>{t.consent} <a href={privacyHref}>{t.privacy}</a>.</span></label>
   <p className={styles.consent}>{newsletterMailCopy[locale].privacyNotice}</p>
   {(state==='preview'||state==='deferred'||state==='error')&&<p className={styles.error} role="alert">{state==='preview'?u.preview:state==='deferred'?u.retry:u.error}</p>}
  </form>
 </div>}
 </section>;
}
