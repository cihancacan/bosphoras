'use strict';
// Public editorial identities only; no network request, supplier API key or traveler data.
// Evaluate before the known commercial deadline to separate mapping coverage from current approval.
const assert=require('node:assert/strict');
const {featuredCityGuides}=require('../data/travel/featuredCityGuides');
const {getNuiteeHotelLinks}=require('../lib/travel/nuiteeLaunch');
const {hotelPartnerKey}=require('../lib/travel/hotelPartners');
const at=Date.parse('2026-11-29T12:00:00Z');
const rows=Object.values(featuredCityGuides).flatMap(city=>city.hotels.map(hotel=>({
 destination:city.slug,name:hotel.name,country:city.country,officialUrl:hotel.officialUrl,
})));
const missing=[],ambiguous=[],ids=new Set();
for(const row of rows){
 const key=hotelPartnerKey(row.destination,row.name);
 const fr=getNuiteeHotelLinks(key,'fr',at);
 const en=getNuiteeHotelLinks(key,'en',at);
 const unique=links=>[...new Set(links.map(link=>new URL(link.url).pathname))];
 const f=unique(fr),e=unique(en);
 assert.deepEqual(f,e,key+' differs across FR/EN');
 if(!f.length){missing.push(row);continue;}
 if(f.length!==1){ambiguous.push({...row,paths:f});continue;}
 ids.add(f[0]);
 for(const [lang,links] of [['fr',fr],['en',en]])for(const link of links){
   const url=new URL(link.url);
   assert.equal(url.searchParams.get('language'),lang);
   assert.equal(url.searchParams.get('currency'),'EUR');
   assert.ok(url.searchParams.get('clientReference')?.startsWith('bosphoras_'));
 }
}
const report={destinations:Object.keys(featuredCityGuides).length,editorial:rows.length,exact:rows.length-missing.length-ambiguous.length,uniqueSupplierProperties:ids.size,missing:missing.length,ambiguous:ambiguous.length};
console.log('NUITEE_RUNTIME_AUDIT '+JSON.stringify(report));
for(const row of missing)console.log('NUITEE_UNMAPPED '+JSON.stringify(row));
for(const row of ambiguous)console.log('NUITEE_AMBIGUOUS '+JSON.stringify(row));
assert.equal(ambiguous.length,0,'Ambiguous supplier mapping must be resolved');
