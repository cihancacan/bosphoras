'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {suggestedBosAlgoCurrency,convertBosAlgoMinor,bosAlgoCurrencies}=require('../lib/travel/bosAlgoCurrency');
const {selectBosAlgoPublicRates}=require('../lib/travel/bosAlgoPublicRates');
const {bosAlgoExchange}=require('../lib/travel/bosAlgoExchange');
const {bosAlgoBookingHref}=require('../lib/travel/bosAlgoSelectBooking');
const oldBatch=require('../data/travel/bosAlgoSelectPublicRates.json');
// Synthetic test fixture only; never used by the public endpoint outside these mocked tests.
const batch={...structuredClone(oldBatch),checkin:'2026-12-24',checkout:'2026-12-27'};
const now=Date.parse('2026-12-07T12:00:00Z');
const fx={EUR:1,USD:1.1,GBP:.85,TRY:40,AED:4,JPY:160,KRW:1500};
for(const [country,language,expected] of [['GB','en-US','GBP'],['US','fr','USD'],['TR','fr','TRY'],['AE','en','AED'],['CA','en','CAD'],['CH','fr','CHF'],['FR','en-US','EUR'],['JP','en','JPY'],['BR','pt','BRL'],['PF','fr','XPF'],[null,'en-US','USD'],[null,'en-GB','GBP'],[null,'en','GBP'],[null,'tr','TRY'],['XX','invalid_tag','EUR']]){
 test('currency for '+country+'/'+language,()=>assert.equal(suggestedBosAlgoCurrency(country,language),expected));
}
test('JPY conversion uses zero decimal places, not euro cents',()=>assert.equal(convertBosAlgoMinor(10000,'EUR','JPY',fx),16000));
test('KRW conversion uses zero decimal places',()=>assert.equal(convertBosAlgoMinor(10000,'EUR','KRW',fx),150000));
test('USD conversion retains cents',()=>assert.equal(convertBosAlgoMinor(97050,'EUR','USD',fx),106755));
test('unavailable conversion fails rather than using a guessed rate',()=>assert.throws(()=>convertBosAlgoMinor(100,'EUR','XXX',fx)));
test('booking keeps currency selection even without dates',()=>assert.equal(new URL(bosAlgoBookingHref('lp123','en',undefined,'USD')).searchParams.get('currency'),'USD'));
test('public crossed price requires a recorded paired reference',()=>{
 const data=structuredClone(batch);const rate=data.rates[0];
 assert(selectBosAlgoPublicRates(data,[rate.hotelId],now)[0].referenceNightlyMinor);
 delete rate.referenceEvidence;
 assert.equal(selectBosAlgoPublicRates(data,[rate.hotelId],now)[0].referenceNightlyMinor,undefined);
 rate.referenceEvidence='Observed before discount beside this exact offer';rate.referenceNightlyEuros=1;
 assert.equal(selectBosAlgoPublicRates(data,[rate.hotelId],now)[0].referenceNightlyMinor,undefined);
});
test('legacy two-night snapshot is not eligible for a three-night stay',()=>assert.deepEqual(selectBosAlgoPublicRates(oldBatch,oldBatch.rates.map(r=>r.hotelId),now),[]));
test('expired observed offers disappear even when a reference is recorded',()=>assert.deepEqual(selectBosAlgoPublicRates(batch,batch.rates.map(r=>r.hotelId),Date.parse('2026-12-14T00:00:00Z')),[]));
test('exchange feed is rejected when stale, future or invalid',async()=>{
 const previous=global.fetch;
 try{for(const time of [now-49*3600000,now+3600000,NaN]){global.fetch=async()=>({ok:true,json:async()=>({result:'success',base_code:'EUR',time_last_update_unix:time/1000,rates:fx})});assert.equal(await bosAlgoExchange(now),null);}}
 finally{global.fetch=previous;}
});
test('preview API converts own prices and refs, does not expose raw FX, and falls back to EUR',async()=>{
 const fetchBefore=global.fetch,nowBefore=Date.now,envBefore=process.env.VERCEL_ENV,feedBefore=process.env.BOSALGO_VERIFIED_RATE_FEED_URL,tokenBefore=process.env.BOSALGO_VERIFIED_RATE_FEED_TOKEN;
 try{
  Date.now=()=>now;process.env.VERCEL_ENV='preview';
  process.env.BOSALGO_VERIFIED_RATE_FEED_URL='https://verified-feed.example.test';process.env.BOSALGO_VERIFIED_RATE_FEED_TOKEN='test-only';
  global.fetch=async url=>({ok:true,json:async()=>String(url).startsWith('https://verified-feed.example.test')?{publicRates:batch}:{result:'success',base_code:'EUR',time_last_update_unix:(now-3600000)/1000,rates:fx}});
  const {NextRequest}=require('next/server');const {GET}=require('../app/api/travel/bosalgo-select/route');
  let response=await GET(new NextRequest('https://example.test/api/travel/bosalgo-select?currency=USD'));
  let data=await response.json();assert.equal(data.currency,'USD');assert.equal(data.comparisons.length,0);assert.equal(data.publicRates.length,12);assert.equal(data.publicRates[0].stayTotalMinor,213510);assert.equal(data.publicRates[0].referenceNightlyMinor,118030);assert(!('rates' in data.exchange));assert.equal(response.headers.get('cache-control'),'private, no-store');
  response=await GET(new NextRequest('https://example.test/api/travel/bosalgo-select',{headers:{'x-vercel-ip-country':'TR'}}));assert.equal((await response.json()).currency,'TRY');
  global.fetch=async url=>{if(String(url).startsWith('https://verified-feed.example.test'))return {ok:true,json:async()=>({publicRates:batch})};throw Error('offline');};data=await (await GET(new NextRequest('https://example.test/api/travel/bosalgo-select?currency=USD'))).json();assert.equal(data.currency,'EUR');assert.deepEqual(data.currencies,['EUR']);assert.equal(data.publicRates[0].stayTotalMinor,194100);
 }finally{global.fetch=fetchBefore;Date.now=nowBefore;if(envBefore===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=envBefore;if(feedBefore===undefined)delete process.env.BOSALGO_VERIFIED_RATE_FEED_URL;else process.env.BOSALGO_VERIFIED_RATE_FEED_URL=feedBefore;if(tokenBefore===undefined)delete process.env.BOSALGO_VERIFIED_RATE_FEED_TOKEN;else process.env.BOSALGO_VERIFIED_RATE_FEED_TOKEN=tokenBefore;}
});

test('weekly stay advances on Monday at midnight in Istanbul, including year rollover', () => {
  const {bosAlgoRateWindow}=require('../lib/travel/bosAlgoRateFeed');
  const sunday=bosAlgoRateWindow(Date.parse('2026-12-27T20:59:59Z'));
  const monday=bosAlgoRateWindow(Date.parse('2026-12-27T21:00:00Z'));
  const tuesday=bosAlgoRateWindow(Date.parse('2026-12-28T21:00:00Z'));
  assert.deepEqual([sunday.checkin,sunday.checkout],['2027-01-07','2027-01-10']);
  assert.deepEqual([monday.checkin,monday.checkout],['2027-01-14','2027-01-17']);
  assert.deepEqual([tuesday.checkin,tuesday.checkout],['2027-01-14','2027-01-17']);
  assert.notEqual(monday.day,tuesday.day);
});

test('production suppresses legacy two-night rates and honors the launch switch', async () => {
  const {NextRequest}=require('next/server');
  const {GET}=require('../app/api/travel/bosalgo-select/route');
  const saved={env:process.env.VERCEL_ENV,disable:process.env.BOSALGO_SELECT_DISABLED,now:Date.now,fetch:global.fetch};
  const request=new NextRequest('https://bosphoras.com/api/travel/bosalgo-select?currency=EUR');
  try {
    process.env.VERCEL_ENV='production';
    delete process.env.BOSALGO_SELECT_DISABLED;
    Date.now=()=>now;
    global.fetch=async()=>{throw Error('offline');};
    const response=await GET(request);
    assert.equal(response.status,200);
    const rates=await response.json();
    assert.equal(rates.publicRates.length,0);
    assert.deepEqual(rates.stay,{checkin:'2026-12-24',checkout:'2026-12-27',adults:2,childrenAges:[],nights:3});
    assert.deepEqual(rates.comparisons,[]);
    Date.now=()=>Date.parse('2026-12-14T00:00:00Z');
    assert.deepEqual((await (await GET(request)).json()).publicRates,[]);
    process.env.BOSALGO_SELECT_DISABLED='true';
    assert.equal((await GET(request)).status,404);
  } finally {
    Date.now=saved.now;
    global.fetch=saved.fetch;
    if(saved.env===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=saved.env;
    if(saved.disable===undefined)delete process.env.BOSALGO_SELECT_DISABLED;else process.env.BOSALGO_SELECT_DISABLED=saved.disable;
  }
});
