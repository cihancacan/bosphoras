'use strict';
const assert=require('node:assert/strict');
const {resolveNewsletterOrigin,readNewsletterBody,newsletterMutationScope,smtpAcceptedRecipient,newsletterResult,smtpFailureKind,newsletterFormRequest,newsletterPostOriginAllowed}=require('../lib/travel/newsletterBoundary');
(async()=>{
 assert.equal(resolveNewsletterOrigin({VERCEL_ENV:'production',VERCEL_URL:'evil.example'}),'https://www.bosphoras.com');
 assert.equal(resolveNewsletterOrigin({VERCEL_ENV:'preview',VERCEL_URL:'bosphoras-preview.vercel.app'}),null);
 assert.equal(resolveNewsletterOrigin({VERCEL_ENV:'preview',VERCEL_URL:'bosphoras-preview.vercel.app',TRAVEL_NEWSLETTER_PREVIEW_ENABLED:'true'}),'https://bosphoras-preview.vercel.app');
 for(const url of ['evil.example','bosphoras-preview.vercel.app.evil.example','https://bosphoras-preview.vercel.app','bosphoras-preview.vercel.app/path','bosphoras-preview.vercel.app:443'])assert.equal(resolveNewsletterOrigin({VERCEL_ENV:'preview',VERCEL_URL:url,TRAVEL_NEWSLETTER_PREVIEW_ENABLED:'true'}),null);
 assert.equal(newsletterMutationScope({VERCEL_ENV:'production'}),undefined);
 assert.equal(newsletterMutationScope({VERCEL_ENV:'preview'}),null);
 assert.equal(newsletterMutationScope({VERCEL_ENV:'preview',TRAVEL_NEWSLETTER_PREVIEW_ENABLED:'true'}),null);
 assert.equal(newsletterMutationScope({VERCEL_ENV:'preview',TRAVEL_NEWSLETTER_PREVIEW_ENABLED:'true',TRAVEL_NEWSLETTER_TEST_EMAIL:'invalid'}),null);
 assert.equal(newsletterMutationScope({VERCEL_ENV:'preview',TRAVEL_NEWSLETTER_PREVIEW_ENABLED:'true',TRAVEL_NEWSLETTER_TEST_EMAIL:' Contact@Bosphoras.com '}),'contact@bosphoras.com');
 const req=(body,type='application/json',headers={})=>new Request('https://example.test/api/travel-newsletter',{method:'POST',headers:{'content-type':type,...headers},body});
 assert.deepEqual(await readNewsletterBody(req('{"action":"subscribe","consent":true}')),{action:'subscribe',consent:true});
 assert.deepEqual(await readNewsletterBody(req('action=confirm&locale=fr','application/x-www-form-urlencoded')),{action:'confirm',locale:'fr'});
 for(const body of ['null','[]','"abc"','{','{"x":"'+('x'.repeat(4100))+'"}'])assert.equal(await readNewsletterBody(req(body)),null);
 assert.equal(await readNewsletterBody(req('{"x":1}','text/plain')),null);
 assert.equal(await readNewsletterBody(req('{"x":1}','application/json',{'content-length':'5000'})),null);
 assert.equal(smtpAcceptedRecipient({accepted:['Contact@Bosphoras.com']},'contact@bosphoras.com'),true);
 assert.equal(smtpAcceptedRecipient({accepted:[],rejected:['contact@bosphoras.com']},'contact@bosphoras.com'),false);
 assert.equal(smtpAcceptedRecipient({},'contact@bosphoras.com'),false);
 assert.equal(newsletterResult(false,false,true),'deferred');
 assert.equal(newsletterResult(true,true,true),'sent');
 assert.equal(newsletterResult(true,false,true),'delivery_failed');
 assert.equal(newsletterResult(false,false,false),newsletterResult(true,true,false));
 assert.equal(smtpFailureKind({code:'EAUTH',message:'private'}),'EAUTH');
 assert.equal(smtpFailureKind({code:'private secret'}),'UNKNOWN');
 const origin='https://example.test';
 const nav={'sec-fetch-site':'same-origin','sec-fetch-mode':'navigate','sec-fetch-dest':'document'};
 const formReq=(headers={})=>req('action=confirm&locale=fr','application/x-www-form-urlencoded',headers);
 assert.equal(newsletterFormRequest(formReq()),true);
 assert.equal(newsletterFormRequest(req('{}')),false);
 assert.equal(newsletterPostOriginAllowed(formReq({origin,...nav}),origin,true),true);
 assert.equal(newsletterPostOriginAllowed(formReq({origin:'null',...nav}),origin,true),true);
 assert.equal(newsletterPostOriginAllowed(formReq(nav),origin,true),true);
 assert.equal(newsletterPostOriginAllowed(formReq({origin:'null'}),origin,true),false);
 assert.equal(newsletterPostOriginAllowed(formReq({origin:'null',...nav,'sec-fetch-site':'cross-site'}),origin,true),false);
 assert.equal(newsletterPostOriginAllowed(formReq({origin:'https://evil.test',...nav}),origin,true),false);
 assert.equal(newsletterPostOriginAllowed(formReq({origin:'null',...nav,'sec-fetch-mode':'cors'}),origin,true),false);
 assert.equal(newsletterPostOriginAllowed(formReq({origin:'null',...nav,'sec-fetch-dest':'iframe'}),origin,true),false);
 assert.equal(newsletterPostOriginAllowed(req('{}','application/json',{origin:'null',...nav}),origin,false),false);
 assert.equal(newsletterPostOriginAllowed(req('{}','application/json',{origin}),origin,false),true);
 assert.equal(newsletterPostOriginAllowed(req('{}','application/json',{origin}),null,false),false);
 // Real GET handler must render a token form without changing state.
 const {GET}=require('../app/api/travel-newsletter/route');
 const response=GET(new Request(origin+'/api/travel-newsletter?action=confirm&locale=fr&token='+'a'.repeat(43)));
 assert.equal(response.status,200);
 assert.equal(response.headers.get('referrer-policy'),'strict-origin');
 assert.equal(response.headers.get('cache-control'),'no-store');
 assert.ok((await response.text()).includes('method="post"'));
 const {buildNewsletterMail,newsletterMailCopy}=require('../lib/travel/newsletterMail');
 const {travelLocaleCodes}=require('../lib/travel/i18n');
 for(const locale of travelLocaleCodes){
  const c=origin+'/api/travel-newsletter?action=confirm&token='+'a'.repeat(43);
  const u=origin+'/api/travel-newsletter?action=unsubscribe&token='+'b'.repeat(43);
  const m=buildNewsletterMail(locale,c,u);
  assert.ok(m.subject&&m.text.includes(c)&&m.text.includes(u)&&m.html.includes(c.replace(/&/g,'&amp;'))&&m.html.includes(u.replace(/&/g,'&amp;')),locale);
  assert.ok(m.html.includes('logo-bosphoras-mask-layer.png')&&m.html.includes('#BF0D51')&&!/<script\b/i.test(m.html),locale);
  assert.ok(newsletterMailCopy[locale].confirmed&&newsletterMailCopy[locale].unsubscribed&&newsletterMailCopy[locale].privacyNotice,locale);
 }
 assert.ok(buildNewsletterMail('ar',origin,origin).html.includes('dir="rtl"'));
 // Refuse to publish a visible but nonfunctional form in production.
 if(process.env.VERCEL_ENV==='production'){
  const env=process.env,visible=env.NEXT_PUBLIC_TRAVEL_NEWSLETTER_ENABLED==='true',enabled=env.TRAVEL_NEWSLETTER_ENABLED==='true';
  assert.equal(visible,enabled,'Production newsletter UI and API flags must match');
  if(enabled){
   const reuse=env.TRAVEL_NEWSLETTER_USE_EXISTING_SMTP==='true';
   const required={TRAVEL_NEWSLETTER_DATABASE_URL:env.TRAVEL_NEWSLETTER_DATABASE_URL,TRAVEL_NEWSLETTER_DATABASE_CA:env.TRAVEL_NEWSLETTER_DATABASE_CA,TRAVEL_NEWSLETTER_RATE_SECRET:env.TRAVEL_NEWSLETTER_RATE_SECRET,TRAVEL_NEWSLETTER_FROM:env.TRAVEL_NEWSLETTER_FROM,SMTP_HOST:env.TRAVEL_NEWSLETTER_SMTP_HOST||(reuse?env.SMTP_HOST:undefined),SMTP_USER:env.TRAVEL_NEWSLETTER_SMTP_USER||(reuse?env.SMTP_USER:undefined),SMTP_PASSWORD:env.TRAVEL_NEWSLETTER_SMTP_PASSWORD||(reuse?env.SMTP_PASS:undefined)};
   for(const [name,value] of Object.entries(required))assert.ok(typeof value==='string'&&value.trim().length>0,'Missing production newsletter configuration: '+name);
   console.log('Production newsletter required configuration present (values not logged)');
  }else console.log('Production newsletter remains disabled by its feature flags');
 }
 console.log('Newsletter boundary, confirmation GET and 10 localized email templates passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
