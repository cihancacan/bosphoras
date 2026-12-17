'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {selectBosAlgoComparisons}=require('../lib/travel/bosAlgoCompare');
const {bosAlgoBookingHref}=require('../lib/travel/bosAlgoSelectBooking');
const now=Date.parse('2027-01-01T12:00:00Z');
const q={hotelId:'lp123',source:'bosphoras',checkin:'2027-02-01',checkout:'2027-02-03',currency:'EUR',nationality:'FR',market:'FR',occupancies:[{adults:2,childrenAges:[]}],roomId:'supplier-room-123',roomLabel:'Deluxe King',bed:'King',view:'Sea',board:'Room only',cancellation:{complete:true,refundable:false,penalties:[{from:'2027-01-01T00:00:00Z',amountMinor:20000}]},paymentTerms:'Pay now',allMandatoryTaxesAndFeesIncluded:true,totalMinor:20000,publicSellingFloorMinor:18000,publicDisplayPermitted:true,rateType:'standard',fetchedAt:'2027-01-01T11:59:00Z',expiresAt:'2027-01-01T12:10:00Z',evidence:'test fixture only'};
const fixture=()=>({authorizations:['bosphoras','booking','expedia','hotels'].map(source=>({source,evidence:'test authorization only',expiresAt:'2027-01-02T00:00:00Z'})),quotes:[structuredClone(q),{...structuredClone(q),source:'booking',totalMinor:25000}]});
const select=x=>selectBosAlgoComparisons(x,['lp123'],now);
test('identical authorized stay compares stay totals and expires',()=>{const [r]=select(fixture());assert.equal(r.savingMinor,5000);assert.equal(r.source,'booking');assert.equal(Date.parse(r.expiresAt),Date.parse(q.expiresAt));});
for(const [name,patch] of Object.entries({hotel:{hotelId:'lp456'},dates:{checkout:'2027-02-04'},room:{roomId:'other-room'},bed:{bed:'Twin'},view:{view:'City'},board:{board:'Breakfast'},currency:{currency:'USD'},nationality:{nationality:'US'},market:{market:'US'},occupancy:{occupancies:[{adults:1,childrenAges:[8]}]},children:{occupancies:[{adults:2,childrenAges:[8]}]},taxes:{allMandatoryTaxesAndFeesIncluded:false},cancellation:{cancellation:{complete:true,refundable:true,penalties:[{from:'2027-01-15T00:00:00Z',amountMinor:20000}]}},incompleteCancellation:{cancellation:{complete:false,refundable:false,penalties:[]}},payment:{paymentTerms:'Pay later'},expired:{expiresAt:'2027-01-01T11:59:59Z'},stale:{fetchedAt:'2027-01-01T11:40:00Z'},future:{fetchedAt:'2027-01-01T12:01:00Z'},skew:{fetchedAt:'2027-01-01T11:50:00Z'},restricted:{publicDisplayPermitted:false},package:{rateType:'package'},unknownSSP:{publicSellingFloorMinor:0},belowSSP:{publicSellingFloorMinor:30000},invalidAmount:{totalMinor:NaN},invalidDate:{checkin:'2027-99-99'},unknownSource:{source:'providerDirect'},unknownCurrency:{currency:'ZZZ'},multiroom:{occupancies:[{adults:2,childrenAges:[]},{adults:2,childrenAges:[]}]}})){
 test('suppresses '+name,()=>{const f=fixture();Object.assign(f.quotes[1],patch);assert.deepEqual(select(f),[]);});
}
test('missing source authorization is rejected',()=>{const f=fixture();f.authorizations=f.authorizations.filter(a=>a.source!=='booking');assert.deepEqual(select(f),[]);});
test('expired authorization is rejected',()=>{const f=fixture();f.authorizations[1].expiresAt='2026-01-01T00:00:00Z';assert.deepEqual(select(f),[]);});
test('SSP or hotel-level enrichment cannot become a comparison',()=>assert.deepEqual(select({suggestedSellingPrice:{source:'booking',amount:250},quotes:[],authorizations:[]}),[]));
test('lowest comparable competitor chosen; no misleading positive saving',()=>{const f=fixture();f.quotes.push({...structuredClone(q),source:'expedia',totalMinor:19000});const [r]=select(f);assert.equal(r.source,'expedia');assert.equal(r.savingMinor,0);});
test('expiry capped at authorization expiry',()=>{const f=fixture();f.authorizations[1].expiresAt='2027-01-01T12:02:00Z';assert.equal(select(f)[0].expiresAt,'2027-01-01T12:02:00.000Z');});
test('expired snapshot fails closed with no price',()=>assert.deepEqual(selectBosAlgoComparisons(fixture(),['lp123'],now+20*60*1000),[]));
test('booking retains hotel, dates, currency and exact occupants',()=>{const [r]=select(fixture());const u=new URL(bosAlgoBookingHref('lp123','fr',r));assert.equal(u.hostname,'booking.bosphoras.com');assert.equal(u.searchParams.get('checkin'),r.checkin);assert.deepEqual(JSON.parse(atob(u.searchParams.get('occupancies'))),[{adults:2,children:[]}]);});
test('unknown hotel uses booking homepage without a guessed ID',()=>assert.equal(new URL(bosAlgoBookingHref(null,'fr')).pathname,'/'));
const React=require('react');const {renderToStaticMarkup}=require('react-dom/server');
const {BosAlgoSelect}=require('../components/travel/BosAlgoSelect');
const hotels=require('../data/travel/bosAlgoSelectHotels.json');
for(const locale of ['fr','en','ru','ar','de','tr','es','zh','pt','it'])test('hotel cards remain visible without unverified prices in '+locale,()=>{
 const html=renderToStaticMarkup(React.createElement(BosAlgoSelect,{locale}));assert.equal((html.match(/<article/g)||[]).length,hotels.length);assert(!html.includes('data-bosalgo-public-rate'));assert.equal((html.match(/data-bosalgo-rating=/g)||[]).length,hotels.length);assert(html.includes('Nuitée'));assert.equal((html.match(/href="https:\/\/booking\.bosphoras\.com\/hotels\/lp[a-z0-9]+\?/g)||[]).length,hotels.length);assert(!/Booking.com|Expedia|Hotels.com|€|25000|20000/.test(html));if(locale==='ar')assert(html.includes('dir="rtl"'));
});
test('server snapshot ships no unverified authorizations or prices',()=>assert.deepEqual(require('../data/travel/bosAlgoSelectQuotes.json'),{authorizations:[],quotes:[]}));

test('all twelve exterior images have provenance and a supported source', () => {
  const credits = require('../data/travel/bosAlgoSelectPhotoCredits.json');
  for (const hotel of hotels) {
    assert(credits[hotel.key]?.source);
    assert(hotel.image?.startsWith('/images/') || new URL(hotel.image).hostname === 'nuitee-hotels.b-cdn.net');
    if (hotel.image.startsWith('/')) assert(require('node:fs').existsSync('public' + hotel.image));
  }
});

test('one row per authorized vendor for the exact same own offer', () => {
  const data=fixture();
  data.quotes.push({...structuredClone(q),source:'expedia',totalMinor:23000});
  data.quotes.push({...structuredClone(q),source:'booking',totalMinor:26000});
  data.quotes.push({...structuredClone(q),source:'hotels',totalMinor:21000,board:'Breakfast'});
  const [result]=select(data);
  assert.deepEqual(result.competitors,[{source:'expedia',totalMinor:23000},{source:'booking',totalMinor:25000}]);
});

test('hotel ratings are sourced and matched to exact property IDs',()=>{const data=require('../data/travel/bosAlgoSelectRatings.json');assert.equal(Object.keys(data.hotels).length,hotels.length);for(const hotel of hotels){const r=data.hotels[hotel.hotelId];assert(r&&r.rating>0&&r.rating<=10&&Number.isInteger(r.reviewCount)&&r.reviewCount>0);assert(r.starRating===null||(r.starRating>0&&r.starRating<=5));assert(Number.isFinite(Date.parse(r.checkedAt)));}assert.equal(data.hotels.lp6556acf7.starRating,null);});
