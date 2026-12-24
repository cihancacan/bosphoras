const assert=require('node:assert/strict');
const fs=require('node:fs');
const {stripTypeScriptTypes}=require('node:module');
const load=async()=>{
 const read=p=>fs.readFileSync(p,'utf8');
 // Run in Node >=22.15; no network, Stripe, Supabase or live transactions.
 const asData=source=>'data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64');
 const countriesUrl=asData(read('lib/club/countryCurrencies.ts'));
 const countries=await import(countriesUrl);
 const market=await import(asData(read('lib/club/marketPricing.ts').replace("'./countryCurrencies'",JSON.stringify(countriesUrl))));
 return {...countries,...market};
};
(async()=>{
 const {clubCountries,clubCountryCurrencies,clubMarketQuote,clubCurrencyCandidates,clubStripeMinor,clubPriceFromMinor}=await load();
 assert.equal(clubCountries.length,250);
 const rates=Object.fromEntries(Object.values(clubCountryCurrencies).map(c=>[c,100]));rates.USD=1;rates.EUR=.9;rates.JPY=150;rates.KZT=525;rates.BRL=5;rates.INR=85;rates.IDR=16000;rates.VND=25000;rates.MAD=10;rates.KWD=.3;
 const supported=new Set(clubCurrencyCandidates);
 for(const country of clubCountries){
  const q=clubMarketQuote(country,rates,supported);
  assert.equal(q.country,country);
  assert.equal(q.taxBehavior,country==='FR'?'inclusive':'exclusive');
  assert.ok(q.amount>0&&Number.isSafeInteger(q.amount));
  assert.ok(clubStripeMinor(q.amount,q.currency)!==null);
 }
 assert.deepEqual([clubMarketQuote('FR',rates,supported).currency,clubMarketQuote('FR',rates,supported).amount,clubMarketQuote('FR',rates,supported).taxBehavior],['EUR',89,'inclusive']);
 assert.deepEqual([clubMarketQuote('DE',rates,supported).currency,clubMarketQuote('DE',rates,supported).amount,clubMarketQuote('DE',rates,supported).taxBehavior],['EUR',89,'exclusive']);
 for(const [country,currency,amount] of [['TR','TRY',4999],['US','USD',99],['GB','GBP',75],['AE','AED',359],['SA','SAR',359],['KZ','KZT',51899],['JP','JPY',14799],['IN','INR',8399],['BR','BRL',489],['MA','MAD',989]]) {
  const q=clubMarketQuote(country,rates,supported);assert.equal(q.currency,currency,country);assert.equal(q.amount,amount,country);
 }
 // Unsupported presentment -> stable USD price, optional local equivalent.
 const kw=clubMarketQuote('KW',rates,supported);assert.equal(kw.currency,'USD');assert.equal(kw.localEquivalent.currency,'KWD');
 const unavailable=clubMarketQuote('JP',null,supported);assert.equal(unavailable.currency,'USD');assert.equal(unavailable.amount,99);
 const unknown=clubMarketQuote('ZZ',rates,supported);assert.equal(unknown.country,null);assert.equal(unknown.currency,'USD');
 assert.equal(clubStripeMinor(15000,'JPY'),15000);
 assert.equal(clubStripeMinor(40000,'ISK'),4000000);
 assert.equal(clubStripeMinor(350000,'UGX'),35000000);
 assert.equal(clubStripeMinor(4999,'TRY'),499900);
 assert.equal(clubStripeMinor(2500000,'VND'),2500000);
 assert.equal(clubPriceFromMinor(35000000,'UGX'),350000);
 console.log('250 country and territory quotes, tax basis, fixed prices, fallbacks and minor units checked (synthetic rates; no live payment).');
})().catch(e=>{console.error(e);process.exitCode=1;});
