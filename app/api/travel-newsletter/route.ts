import {NextResponse} from 'next/server';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {getNewsletterStore} from '@/lib/travel/newsletterStore';
import {travelLocaleCodes,type TravelLocale} from '@/lib/travel/i18n';
import {newsletterCopy,NEWSLETTER_CONSENT_VERSION} from '@/lib/travel/newsletterCopy';
import {buildNewsletterMail,newsletterMailCopy} from '@/lib/travel/newsletterMail';
import {resolveNewsletterOrigin,readNewsletterBody,newsletterMutationScope,smtpAcceptedRecipient,newsletterResult,smtpFailureKind,newsletterFormRequest,newsletterPostOriginAllowed} from '@/lib/travel/newsletterBoundary';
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
const page=(locale:TravelLocale,action:string,value:string,done=false,failed=false,status=failed?400:200)=>{
 const t=newsletterCopy[locale];
 const label=action==='unsubscribe'?t.unsubscribe:t.confirm;
 const m=newsletterMailCopy[locale],successTitle=action==='unsubscribe'?m.unsubscribed:m.confirmed,successBody=action==='unsubscribe'?m.unsubscribedBody:m.confirmedBody;
 const body=done||failed
  ? '<div class="symbol" aria-hidden="true">'+(done?'✓':'!')+'</div><h1>'+esc(done?successTitle:t.actionTitle)+'</h1><p role="status">'+esc(done?successBody:t.error)+'</p>'
  : '<h1>'+esc(t.actionTitle)+'</h1><form method="post" action="'+path+'"><input type="hidden" name="action" value="'+esc(action)+'"><input type="hidden" name="token" value="'+esc(value)+'"><input type="hidden" name="locale" value="'+locale+'"><button type="submit">'+esc(label)+'</button></form>';
 return new Response('<!doctype html><html lang="'+locale+'" dir="'+(locale==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bosphoras — '+esc(label)+'</title><style>*{box-sizing:border-box}body{margin:0;font:16px system-ui;color:#161616;background:#FAF8F9;padding:24px}main{max-width:500px;margin:10vh auto;background:white;padding:clamp(24px,6vw,42px);border:1px solid #ecd8e2;border-radius:24px;box-shadow:0 12px 35px #50142a0d;text-align:center}strong{display:block;font-size:12px;letter-spacing:.14em;color:#9E0B43}h1{font-size:clamp(24px,5vw,32px);line-height:1.2;margin:22px 0}p{line-height:1.65;color:#514a4e;overflow-wrap:anywhere}.symbol{background:#fff0f5;color:#BF0D51;border-radius:50%;width:64px;height:64px;display:grid;place-items:center;font-size:32px;margin:24px auto 0}button{background:#BF0D51;color:white;border:0;padding:15px 24px;border-radius:11px;font:inherit;font-weight:650;cursor:pointer;min-height:48px;width:100%}button:hover{background:#9E0B43}button:focus-visible{outline:2px solid #BF0D51;outline-offset:3px}</style></head><body><main><strong>BOSPHORAS · TRAVEL</strong>'+body+'</main></body></html>',{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'strict-origin','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}});
};
export function GET(request:Request){const u=new URL(request.url),a=u.searchParams.get('action'),v=u.searchParams.get('token'),l=localeOf(u.searchParams.get('locale'));if((a!=='confirm'&&a!=='unsubscribe')||!validToken(v))return page(l,'','',false,true);return page(l,a,v);}
export async function POST(request:Request){
 const c=cfg(),form=newsletterFormRequest(request);
 let locale:TravelLocale='en';let formAction='';
 const fail=(status:number,code:string)=>{console.warn('[travel-newsletter] '+code);return form?page(locale,formAction,'',false,true,status):json(status,code);};
 // Links may be followed by automated scanners: only POST changes subscription state.
 try{
  const data=await readNewsletterBody(request);
  if(!data)return fail(400,'invalid_body');
  locale=localeOf(data.locale);
  const action=data.action;
  if(action==='confirm'||action==='unsubscribe')formAction=action;
  const publicOrigin=origin();
  if(!publicOrigin||!newsletterPostOriginAllowed(request,publicOrigin,form))return fail(403,'origin_rejected');
  const scope=newsletterMutationScope(process.env);
  if(scope===null)return fail(503,'preview_scope_missing');
  const db=getNewsletterStore(process.env);
  if(!db)return fail(503,'store_unavailable');
  if(form&&(action==='confirm'||action==='unsubscribe')){
   if(!validToken(data.token))return fail(400,'invalid_token_format');
   const now=new Date().toISOString(),digest=hash(data.token);
   const changed=action==='confirm'?await db.confirm(digest,now,scope):await db.unsubscribe(digest,now,scope);
   console.info('[travel-newsletter] '+action+(changed?' completed':' invalid or expired'));
   return page(locale,action,'',changed,!changed);
  }
  if(form||action!=='subscribe'||process.env.TRAVEL_NEWSLETTER_ENABLED!=='true'||!c.rate||!c.host||!c.user||!c.pass||!c.from)return fail(503,'request_unavailable');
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
   const message=buildNewsletterMail(locale,link('confirm',confirm),link('unsubscribe',unsub));
   const info=await mailer.sendMail({from:c.from,to:email,replyTo:'contact@bosphoras.com',...message});
   const accepted=smtpAcceptedRecipient(info,email);
   console.info(accepted?'[travel-newsletter] SMTP accepted recipient':'[travel-newsletter] SMTP did not accept recipient');
   return json(accepted?200:503,newsletterResult(true,accepted,scope!==undefined));
  }catch(error){console.warn('[travel-newsletter] SMTP delivery failed '+smtpFailureKind(error));return json(503,'delivery_failed');}finally{mailer.close();}
 }catch{return fail(503,form?'token_action_failed':'request_unavailable');}
}
