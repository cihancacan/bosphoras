/** One-shot server-only read audit. Never logs credentials or raw supplier payloads. */
'use strict';
const fs=require('node:fs');
const allHotels=require('../data/travel/bosAlgoSelectHotels.json');
const scope=process.argv.find(x=>x.startsWith('--hotel-keys='))?.split('=')[1].split(',');
const hotels=scope?allHotels.filter(h=>scope.includes(h.key)):allHotels;
const key=process.env.NUITEE_API_KEY;
// Re-run only after the existing key is configured; no paid service activation.
const report={checkedAt:new Date().toISOString(),credentialConfigured:Boolean(key),hotels:[],enrichment:{status:'not_verified',sourcesObserved:[],displayAuthorized:false,comparisonReady:false},priceIndex:'not_called_billable',booking:'not_called'};
const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
async function request(path,params,body){
 const url=new URL('https://api.liteapi.travel/v3.0'+path);
 for(const [k,v] of Object.entries(params||{}))url.searchParams.set(k,String(v));
 try{
  const r=await fetch(url,{method:body?'POST':'GET',headers:{'X-API-Key':key,accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(25000)});
  return {http:r.status,body:r.ok?await r.json():null};
 }catch{return {http:null,body:null};}
}
function matches(h,d){
 const name=[h.name,...h.aliases||[]].some(n=>norm(n)===norm(d.name));
 const country=String(d.countryCode||d.country||'').toUpperCase();
 return name&&country===h.country&&new RegExp(h.addressPattern,'i').test(norm(d.address));
}
(async()=>{
 if(!key) report.hotels=hotels.map(h=>({key:h.key,name:h.name,hotelId:h.hotelId,status:'not_reverified_missing_server_credential'}));
 if(key) for(const h of hotels){
  let id=h.hotelId||h.candidateHotelId;let lookupHttp;
  if(!id){
   const list=await request('/data/hotels',{countryCode:h.country,cityName:h.city,hotelName:h.lookupName||h.name,limit:20,language:'en'});lookupHttp=list.http;
   let candidates=Array.isArray(list.body?.data)?list.body.data:[];
   if(!candidates.some(d=>[h.name,...h.aliases||[]].some(n=>norm(n)===norm(d.name)))){
    const broader=await request('/data/hotels',{countryCode:h.country,hotelName:h.lookupName||h.name,limit:25,language:'en'});
    if(Array.isArray(broader.body?.data))candidates=broader.body.data;
   }
   h.candidates=candidates.slice(0,8).map(d=>({hotelId:d.id,name:d.name,address:d.address,country:d.country,city:d.city}));
   const exact=candidates.filter(d=>[h.name,...h.aliases||[]].some(n=>norm(n)===norm(d.name)));
   if(exact.length===1)id=exact[0].id;
  }
  if(!id||!/^lp[a-z0-9]+$/i.test(id)){report.hotels.push({key:h.key,name:h.name,status:'unresolved',lookupHttp,candidates:h.candidates});continue;}
  const detail=await request('/data/hotel',{hotelId:id,language:'en'});const d=detail.body?.data;
  const verified=Boolean(d&&matches(h,d));
  report.hotels.push({key:h.key,name:h.name,hotelId:id,http:detail.http,status:verified?'verified':'requires_review',...(d?{supplierName:d.name,supplierCountry:d.countryCode||d.country,supplierCity:d.city,address:d.address}:{})});
  await new Promise(r=>setTimeout(r,150));
 }
 if(key&&!process.argv.includes('--identity-only')){
  const ids=report.hotels.filter(h=>h.status==='verified').map(h=>h.hotelId);
  if(ids.length){
   const day=new Date();day.setUTCDate(day.getUTCDate()+45);const checkin=day.toISOString().slice(0,10);day.setUTCDate(day.getUTCDate()+2);const checkout=day.toISOString().slice(0,10);
   const r=await request('/hotels/rates',{}, {hotelIds:ids,checkin,checkout,currency:'EUR',guestNationality:'FR',occupancies:[{adults:2}],maxRatesPerHotel:1,timeout:10});
   const observed=new Set();let offers=0;
   function walk(v){if(!v||typeof v!=='object')return;if(v.suggestedSellingPrice){const ss=Array.isArray(v.suggestedSellingPrice)?v.suggestedSellingPrice:[v.suggestedSellingPrice];for(const s of ss)if(typeof s?.source==='string'&&/^(booking(\.com)?|expedia(\.com)?|hotels(\.com)?|providerDirect)$/i.test(s.source))observed.add(s.source);}if(v.offerId)offers++;for(const child of Object.values(v))if(typeof child==='object')walk(child);}
   walk(r.body?.data);
   report.enrichment={...report.enrichment,http:r.http,checkin,checkout,adults:2,rooms:1,currency:'EUR',offersReturned:offers,sourcesObserved:[...observed],status:r.http===200?(observed.size?'source_fields_observed_not_display_permission':'no_source_evidence'):'request_failed',reason:'SSP is a public selling floor; source presence does not prove named display rights or room/cancellation equivalence. No public prices released.'};
  }
 }
 fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/bosalgo-access-audit.json',JSON.stringify(report,null,2)+'\n');
 console.log('BOSALGO_SANITIZED_REPORT='+JSON.stringify(report));
})().catch(()=>{console.error('Audit failed; no supplier payload logged.');process.exitCode=1;});
