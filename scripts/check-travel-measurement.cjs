const {test}=require('node:test');
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {parseConsent,consentFromCookie,readConsent,saveConsent}=require('../lib/measurement/consent');
const {safeParameters,safeCampaigns,openAIEvent}=require('../lib/measurement/events');
const {handleMeasurement}=require('../lib/measurement/server');
const cookie=(analytics=false,advertising=false,support=false)=>'bosphoras_consent_v1='+encodeURIComponent(JSON.stringify({version:1,analytics,advertising,support,updatedAt:Date.now()}));
const input=()=>({name:'hotel_search_submit',event_id:randomUUID(),timestamp_ms:Date.now()});
const request=(body,consent=cookie(false,true),origin='https://www.bosphoras.com')=>new Request('https://www.bosphoras.com/api/travel/measurement',{method:'POST',headers:{'content-type':'application/json',origin,cookie:consent},body:JSON.stringify(body)});
test('consent denies missing, corrupt, expired and future values',()=>{
 for(const c of [undefined,'oops',encodeURIComponent(JSON.stringify({version:1,analytics:true,advertising:true,support:true,updatedAt:0})),encodeURIComponent(JSON.stringify({version:1,analytics:true,advertising:true,support:true,updatedAt:Date.now()+86400000}))]) assert.equal(parseConsent(c).analytics,false);
 assert.equal(consentFromCookie(cookie(true)).analytics,true);
});
test('parameters and campaign attribution drop unapproved fields and personal data',()=>{
 assert.deepEqual(safeParameters({language:'fr',email:'guest@example.com',destination:'Paris',hotel_id:'lp123',value:'500'}),{language:'fr',hotel_id:'lp123'});
 assert.deepEqual(safeCampaigns('?utm_source=chatgpt&utm_campaign=hotels&utm_term=guest@example.com&email=guest@example.com&oppref=private'),{utm_source:'chatgpt',utm_campaign:'hotels'});
 assert.deepEqual(safeCampaigns('?utm_campaign=guest@example.com'),{});
});
test('only landing is standard page event, clicks are custom, never order_created',()=>{
 assert.equal(openAIEvent('landing_view').type,'page_viewed');
 for(const name of ['hotel_search_submit','flight_search_submit','bosalgo_select_click','booking_engine_open']) assert.equal(openAIEvent(name).type,'custom');
});
test('HTTP consent, origin, disabled configuration and protected event boundary',async()=>{
 process.env.OPENAI_MEASUREMENT_ENABLED='false';
 assert.equal((await handleMeasurement(request(input(),cookie()))).status,403);
 assert.equal((await handleMeasurement(request(input(),cookie(true)))).status,403);
 assert.equal((await handleMeasurement(request(input(),cookie(false,true),'https://attacker.invalid'))).status,403);
 assert.equal((await handleMeasurement(request(input()))).status,503);
 process.env.OPENAI_MEASUREMENT_ENABLED='true';process.env.OPENAI_PIXEL_ID='test-pixel';process.env.OPENAI_CONVERSIONS_API_KEY='test-key';
 for(const body of [{...input(),name:'purchase'},{...input(),name:'order_created'},{...input(),name:'begin_checkout'},{...input(),email:'guest@example.com'},{...input(),timestamp_ms:0},{...input(),event_id:'invalid'},{...input(),oppref:'a\nb'}]) assert.equal((await handleMeasurement(request(body))).status,400);
 const original=global.fetch;let forwarded;
 const originalInfo=console.info, originalWarn=console.warn, logs=[];
 console.info=(...args)=>logs.push(args);console.warn=(...args)=>logs.push(args);
 try{
 global.fetch=async(url,options)=>{forwarded={url,options};return new Response('{}',{status:200});};
 const event={...input(),oppref:'opaque-test-click'};
 assert.equal((await handleMeasurement(request(event))).status,202);
 const payload=JSON.parse(forwarded.options.body);
 assert.equal(payload.events[0].id,event.event_id);assert.equal(payload.events[0].oppref,event.oppref);
 assert.equal(payload.events[0].opt_out,true);assert.equal(payload.events[0].user,undefined);
 assert.deepEqual(payload.events[0].data,{type:'custom'});
 assert.ok(!forwarded.options.body.includes('test-key'));
 global.fetch=async()=>new Response('{}',{status:429});
 assert.equal((await handleMeasurement(request(input()))).status,502);
 assert.deepEqual(logs,[['[travel-measurement] accepted_by_provider','hotel_search_submit'],['[travel-measurement] provider_rejected','hotel_search_submit',429]]);
 assert.ok(!JSON.stringify(logs).includes('opaque-test-click'));
 global.fetch=async()=>{throw Error('private provider detail');};
 assert.equal((await handleMeasurement(request(input()))).status,502);
 assert.deepEqual(logs.at(-1),['[travel-measurement] delivery_failed','hotel_search_submit']);
 }finally{console.info=originalInfo;console.warn=originalWarn;global.fetch=original;delete process.env.OPENAI_MEASUREMENT_ENABLED;delete process.env.OPENAI_PIXEL_ID;delete process.env.OPENAI_CONVERSIONS_API_KEY;}
});
test('client is silent before consent and separates analytics from advertising',()=>{
 const sent=[];const stored=new Map();const scripts=[];
 global.window={location:{reload(){sent.push('reload');}},dispatchEvent(){},};
 global.location={origin:'https://www.bosphoras.com',pathname:'/travel',search:'?utm_source=chatgpt&oppref=opaque-test-click',hostname:'www.bosphoras.com',protocol:'https:'};
 global.document={cookie:'',getElementById:()=>scripts[0],createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}};
 global.navigator={};global.crypto={randomUUID};global.sessionStorage={getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)};
 const original=global.fetch;global.fetch=async(url,options)=>{if(options.method==='DELETE')return new Response('{}');sent.push(JSON.parse(options.body));return new Response('{}');};
 const client=require('../lib/measurement/client');client.setAPIEnabled(true);
 client.configureGoogle();client.trackEvent('hotel_search_submit');assert.equal(scripts.length,0);assert.equal(sent.length,0);assert.equal(stored.size,0);
 document.cookie=cookie(false,true);client.configureGoogle();assert.equal(scripts.length,0);client.trackEvent('booking_engine_open');assert.equal(sent.length,1);sent.length=0;stored.clear();
 document.cookie=cookie(true);client.configureGoogle();client.trackEvent('hotel_search_submit');
 assert.equal(scripts.length,1);assert.equal(sent.length,0);assert.equal(JSON.parse(stored.values().next().value).oppref,undefined);
 assert.ok(window.dataLayer.some(args=>args[0]==='event'&&args[1]==='hotel_search_submit'));
 document.cookie=cookie(false,true);client.configureGoogle();const previous=window.dataLayer.length;client.trackEvent('flight_search_submit');assert.equal(window.dataLayer.length,previous);assert.equal(sent.length,1);
 assert.equal(sent[0].name,'flight_search_submit');assert.equal(sent[0].oppref,'opaque-test-click');
 const expiry=JSON.parse(stored.get('bosphoras_attribution_v1')).expires;const clock=Date.now;const baseTime=clock();try{Date.now=()=>baseTime+1000;client.trackEvent('contact_click');assert.equal(JSON.parse(stored.get('bosphoras_attribution_v1')).expires,expiry);}finally{Date.now=clock;}
 navigator.globalPrivacyControl=true;client.trackEvent('flight_search_submit');assert.equal(sent.length,1);navigator.globalPrivacyControl=false;
 document.cookie=cookie(true,true);saveConsent({analytics:false,advertising:false,support:false});assert.equal(sent.at(-1),'reload');assert.equal(stored.size,0);
 global.fetch=original;
});
