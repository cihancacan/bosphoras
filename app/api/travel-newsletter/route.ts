import {NextResponse} from 'next/server';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {getNewsletterStore} from '@/lib/travel/newsletterStore';
import {travelLocaleCodes,type TravelLocale} from '@/lib/travel/i18n';
import {newsletterCopy,NEWSLETTER_CONSENT_VERSION} from '@/lib/travel/newsletterCopy';
import {resolveNewsletterOrigin,readNewsletterBody,newsletterMutationScope,smtpAcceptedRecipient,newsletterResult,smtpFailureKind} from '@/lib/travel/newsletterBoundary';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const token=()=>randomBytes(32).toString('base64url');
const validToken=(s:unknown):s is string=>typeof s==='string'&&/^[A-Za-z0-9_-]{43}$/.test(s);
const localeOf=(s:unknown):TravelLocale=>travelLocaleCodes.includes(s as TravelLocale)?s as TravelLocale:'en';
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const path='/api/travel-newsletter';
const origin=()=>resolveNewsletterOrigin(process.env);
const cfg=()=>{const reuse=process.env.TRAVEL_NEWSLETTER_USE_EXISTING_SMTP==='true';return {rate:process.env.TRAVEL_NEWSLETTER_RATE_SECRET,host:process.env.TRAVEL_NEWSLETTER_SMTP_HOST||(reuse?process.env.SMTP_HOST:undefined),user:process.env.TRAVEL_NEWSLETTER_SMTP_USER||(reuse?process.env.SMTP_USER:undefined),pass:process.env.TRAVEL_NEWSLETTER_SMTP_PASSWORD||(reuse?process.env.SMTP_PASS:undefined),from:process.env.TRAVEL_NEWSLETTER_FROM};};
const json=(status:number,code='unavailable')=>NextResponse.json({ok:status<400,code},{status,headers:{'Cache-Control':'no-store'}});
const page=(locale:TravelLocale,action:string,value:string,done=false,failed=false)=>{
 const t=newsletterCopy[locale];
 const body=done||failed?'<p>'+esc(done?t.done:t.error)+'</p>':'<h1>'+esc(t.actionTitle)+'</h1><form method="post" action="'+path+'"><input type="hidden" name="action" value="'+esc(action)+'"><input type="hidden" name="token" value="'+esc(value)+'"><input type="hidden" name="locale" value="'+locale+'"><button type="submit">'+esc(action==='confirm'?t.confirm:t.unsubscribe)+'</button></form>';
 return new Response('<!doctype html><html lang="'+locale+'" dir="'+(locale==='ar'?'rtl':'ltr')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bosphoras</title><style>body{font:16px system-ui;color:#161616;background:#FAF8F9;padding:32px}main{max-width:480px;margin:8vh auto;background:white;padding:28px;border-radius:16px}button{background:#BF0D51;color:white;border:0;padding:14px 24px;border-radius:8px;font:inherit;cursor:pointer}</style><main><strong>Bosphoras</strong>'+body+'</main></html>',{status:failed?400:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}});
};
export function GET(request:Request){const u=new URL(request.url),a=u.searchParams.get('action'),v=u.searchParams.get('token'),l=localeOf(u.searchParams.get('locale'));if((a!=='confirm'&&a!=='unsubscribe')||!validToken(v))return page(l,'','',false,true);return page(l,a,v);}
export async function POST(request:Request){
 const c=cfg(),type=request.headers.get('content-type')||'',form=!type.includes('application/json');
 // Links may be followed by automated scanners: only POST changes subscription state.
 try{
  const data=await readNewsletterBody(request);
  if(!data)return json(400);
  const publicOrigin=origin();
  if(!publicOrigin||request.headers.get('origin')!==publicOrigin)return json(403);
  const scope=newsletterMutationScope(process.env);
  if(scope===null)return json(503);
  const locale=localeOf(data.locale),t=newsletterCopy[locale],action=data.action;
  const db=getNewsletterStore(process.env);
  if(!db)return form?page(locale,'','',false,true):json(503);
  if(form&&(action==='confirm'||action==='unsubscribe')){
   if(!validToken(data.token))return page(locale,'','',false,true);
   const now=new Date().toISOString(),digest=hash(data.token);
   const changed=action==='confirm'?await db.confirm(digest,now,scope):await db.unsubscribe(digest,now,scope);
   return page(locale,'','',changed,!changed);
  }
  if(form||action!=='subscribe'||process.env.TRAVEL_NEWSLETTER_ENABLED!=='true'||!c.rate||!c.host||!c.user||!c.pass||!c.from)return json(503);
  if(data.website)return json(200,'received');
  const email=typeof data.email==='string'?data.email.trim().toLowerCase():'';
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||data.consent!==true||data.version!==NEWSLETTER_CONSENT_VERSION)return json(400);
  const ip=request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'unknown';
  if(scope!==undefined&&email!==scope)return json(403,'preview_email_only');
  const bucket=createHmac('sha256',c.rate).update(ip).digest('hex'),confirm=token(),unsub=token();
  const reserved=await db.reserve({email,locale,version:NEWSLETTER_CONSENT_VERSION,confirmationHash:hash(confirm),unsubscribeHash:hash(unsub),bucket});
  if(!reserved){console.info('[travel-newsletter] reservation deferred');return json(scope!==undefined?429:200,newsletterResult(false,false,scope!==undefined));}
  const link=(action:string,value:string)=>publicOrigin+path+'?'+new URLSearchParams({action,token:value,locale});
  // Existing nodemailer dependency. Credentials stay server-side.
  const nodemailer=require('nodemailer');
  const mailer=nodemailer.createTransport({host:c.host,port:465,secure:true,auth:{user:c.user,pass:c.pass},connectionTimeout:10000,socketTimeout:15000});
  try{
   const info=await mailer.sendMail({from:c.from,to:email,subject:'Bosphoras — '+t.confirm,text:t.mailBody+'\n\n'+t.confirm+': '+link('confirm',confirm)+'\n\n'+t.unsubscribe+': '+link('unsubscribe',unsub)});
   const accepted=smtpAcceptedRecipient(info,email);
   console.info(accepted?'[travel-newsletter] SMTP accepted recipient':'[travel-newsletter] SMTP did not accept recipient');
   return json(accepted?200:503,newsletterResult(true,accepted,scope!==undefined));
  }catch(error){console.warn('[travel-newsletter] SMTP delivery failed '+smtpFailureKind(error));return json(503,'delivery_failed');}finally{mailer.close();}
 }catch{console.warn('[travel-newsletter] request failed before confirmed SMTP acceptance');return json(503,'unavailable');}
}
