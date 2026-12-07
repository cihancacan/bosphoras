const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {validSignature,validToken,amountMinor,parseConfirmedHotel}=require('../lib/measurement/bookingProtocol');
const {handleNuiteeWebhook}=require('../lib/measurement/webhook');
const {handleAttributionSession}=require('../lib/measurement/session');
const reference='bp_01234567-1234-4123-8123-0123456789ab';
const now=Date.now();
const booking={bookingId:'fixture-only',status:'CONFIRMED',clientReference:reference,createdAt:new Date(now).toISOString(),price:260.36,voucherTotalAmount:13.01,sellingPriceToUser:247.35,currency:'EUR'};
const fixture=(changes={})=>({event_id:'fixture-event',event_name:'booking.book',sandbox:false,response:JSON.stringify({...booking,...changes})});
test('signed raw bytes, constant-time token and bounded replay window',()=>{
 const body=Buffer.from('{"fixture":true}'),ts=String(Math.floor(now/1000)),secret='fixture-secret';
 const sign=createHash('sha512').update(body).update(secret).update(ts).digest('hex');
 assert.equal(validSignature(body,ts,sign,secret,now),true);
 assert.equal(validSignature(Buffer.from('{"fixture":false}'),ts,sign,secret,now),false);
 assert.equal(validSignature(body,ts,sign,secret,now+301000),false);
 for(const value of [null,'0'.repeat(128),'bad'])assert.equal(validSignature(body,ts,value,secret,now),false);
 assert.equal(validToken('Bearer fixture-token','fixture-token'),true);assert.equal(validToken('fixture-token','fixture-token'),true);assert.equal(validToken('wrong','fixture-token'),false);
});
test('confirmed hotel amount uses actual post-voucher selling value and ISO minor units',()=>{
 assert.equal(amountMinor(247.35,'EUR'),24735);assert.equal(amountMinor(1200,'JPY'),1200);assert.equal(amountMinor(1.234,'KWD'),1234);
 for(const [v,c] of [[-1,'EUR'],[Infinity,'EUR'],[1.234,'EUR'],[1,'XXX'],['1','EUR']])assert.equal(amountMinor(v,c),null);
 const order=parseConfirmedHotel(fixture(),now);assert.equal(order.amountMinor,24735);assert.equal(order.currency,'EUR');
 assert.deepEqual(Object.keys(order).sort(),['amountMinor','currency','eventHash','eventId','eventType','occurredAt','orderHash','reference'].sort());
 assert.equal(order.eventId,parseConfirmedHotel({...fixture(),event_id:'redelivery-new-id'},now).eventId);
 assert.ok(!JSON.stringify(order).includes('fixture-only'));
 for(const changes of [{status:'PENDING'},{sellingPriceToUser:260.36},{currency:'XXX'},{createdAt:new Date(now-8*86400000).toISOString()},{clientReference:'bosphoras_search'},{price:-1}])assert.equal(parseConfirmedHotel(fixture(changes),now),null);
 for(const envelope of [{...fixture(),sandbox:true},{...fixture(),event_name:'booking.prebook'},{...fixture(),event_name:'flight.book.confirmed'},{...fixture(),response:'bad'}])assert.equal(parseConfirmedHotel(envelope,now),null);
});
test('webhook fails closed without activation and never sends a fabricated sale',async()=>{
 const original=global.fetch;let sent=0;global.fetch=async()=>{sent++;throw Error('must not send');};
 try{
 delete process.env.NUITEE_WEBHOOK_SIGNING_SECRET;delete process.env.NUITEE_WEBHOOK_AUTH_TOKEN;
 assert.equal((await handleNuiteeWebhook(new Request('https://www.bosphoras.com/api/travel/nuitee-webhook',{method:'POST'}))).status,503);
 process.env.NUITEE_WEBHOOK_SIGNING_SECRET='fixture-secret';process.env.NUITEE_WEBHOOK_AUTH_TOKEN='fixture-token';
 const raw=JSON.stringify(fixture()),ts=String(Math.floor(Date.now()/1000));const signature=createHash('sha512').update(raw).update('fixture-secret').update(ts).digest('hex');
 const req=(token='fixture-token',sig=signature)=>new Request('https://www.bosphoras.com/api/travel/nuitee-webhook',{method:'POST',headers:{'content-type':'application/json',authorization:token,'x-request-timestamp':ts,'x-request-signature':sig},body:raw});
 assert.equal((await handleNuiteeWebhook(req('wrong'))).status,401);assert.equal((await handleNuiteeWebhook(req('fixture-token','bad'))).status,401);
 delete process.env.NUITEE_PURCHASE_VERIFIED;assert.equal((await handleNuiteeWebhook(req())).status,503);assert.equal(sent,0);
 }finally{global.fetch=original;delete process.env.NUITEE_WEBHOOK_SIGNING_SECRET;delete process.env.NUITEE_WEBHOOK_AUTH_TOKEN;}
});
test('private attribution rejects cross-origin, no-consent and extra fields before storage',async()=>{
 process.env.TRAVEL_MEASUREMENT_DATABASE_URL='fixture';process.env.TRAVEL_MEASUREMENT_DATABASE_CA='fixture';
 const req=(origin,cookie='',body={})=>new Request('https://www.bosphoras.com/api/travel/attribution',{method:'POST',headers:{origin,cookie,'content-type':'application/json'},body:JSON.stringify(body)});
 const consent='bosphoras_consent_v1='+encodeURIComponent(JSON.stringify({version:1,analytics:true,advertising:true,support:false,updatedAt:Date.now()}));
 try{
 assert.equal((await handleAttributionSession(req('https://attacker.invalid',consent))).status,403);
 assert.equal((await handleAttributionSession(req('https://www.bosphoras.com'))).status,403);
 assert.equal((await handleAttributionSession(req('https://www.bosphoras.com',consent,{email:'fixture@example.invalid'}))).status,400);
 assert.equal((await handleAttributionSession(req('https://www.bosphoras.com',consent,{oppref:'bad\nvalue'}))).status,400);
 }finally{delete process.env.TRAVEL_MEASUREMENT_DATABASE_URL;delete process.env.TRAVEL_MEASUREMENT_DATABASE_CA;}
});
test('handoff preserves supplier prefill, generates a per-flow reference and never forwards click IDs',async()=>{
 const original=global.fetch;global.window={};global.document={cookie:''};global.navigator={};global.location={origin:'https://www.bosphoras.com',search:'?oppref=fixture-click'};global.sessionStorage={getItem:()=>null};
 const {attributedBookingHref}=require('../lib/measurement/handoff');let calls=0;
 global.fetch=async(url,options)=>{calls++;assert.equal(url,'/api/travel/attribution');assert.equal(JSON.parse(options.body).oppref,'fixture-click');return Response.json({reference},{status:201});};
 const href='https://booking.bosphoras.com/hotels/lp123?checkin=2027-01-02&checkout=2027-01-03&language=fr&clientReference=bosphoras_search';
 try{
 assert.equal(await attributedBookingHref(href),href);assert.equal(calls,0);
 document.cookie='bosphoras_consent_v1='+encodeURIComponent(JSON.stringify({version:1,analytics:false,advertising:true,support:false,updatedAt:Date.now()}));
 const result=new URL(await attributedBookingHref(href));assert.equal(calls,1);assert.equal(result.searchParams.get('clientReference'),reference);assert.equal(result.searchParams.get('checkin'),'2027-01-02');assert.equal(result.searchParams.has('oppref'),false);
 assert.equal(await attributedBookingHref('https://thirdparty.invalid/?x=1'),'https://thirdparty.invalid/?x=1');assert.equal(calls,1);
 global.fetch=async()=>{throw Error('offline');};assert.equal(await attributedBookingHref(href),href);
 }finally{global.fetch=original;}
});
