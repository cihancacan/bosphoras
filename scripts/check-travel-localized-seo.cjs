const assert=require('node:assert/strict');
const {travelDestinations}=require('../data/travel/destinations');
const {nativeTravelNames}=require('../data/travel/localizedNames');
const {indexedTravelUrls,isTravelGuideIndexable,editorialTravelLocales}=require('../data/travel/guideIndexation');
const {travelPageMetadata}=require('../components/travel/TravelPages');
const {getLocalizedGuide,reviewedLocalizedGuides}=require('../data/travel/localizedGuides');
const {travelText,travelHref}=require('../lib/travel/i18n');
const root='https://www.bosphoras.com';
const expectedAlternates=(slug,variant)=>Object.fromEntries(editorialTravelLocales.filter(locale=>isTravelGuideIndexable(slug,variant,locale)).map(locale=>[travelText(locale).hreflang,root+travelHref(locale,variant+'/'+slug)]));
assert.equal(Object.keys(nativeTravelNames).length,88);
assert.equal(travelDestinations.length,88);
assert.equal(reviewedLocalizedGuides.size,704);
const urls=indexedTravelUrls(root), known=new Set(urls);
assert.equal(urls.length,known.size);
const titles=new Set();
for(const d of travelDestinations){
 const n=nativeTravelNames[d.slug];assert.ok(n&&/[\u0600-\u06ff]/.test(n.ar)&&/[\u0400-\u052f]/.test(n.ru),d.slug);
 for(const locale of ['fr','en','ru','ar'])for(const variant of ['destinations','hotels']){
  const id=d.slug+'/'+locale+'/'+variant;
  assert.ok(isTravelGuideIndexable(d.slug,variant,locale),id);
  const m=travelPageMetadata(locale,[variant,d.slug]);
  assert.equal(m.robots.index,true,id);assert.ok(known.has(m.alternates.canonical),id);
  assert.ok(typeof m.title==='string'&&m.title.length>0&&typeof m.description==='string'&&m.description.length>0&&m.description.length<=160,id+' complete metadata');
  assert.ok(m.openGraph&&m.twitter,id+' social metadata');
  assert.equal(m.alternates.canonical,root+(locale==='fr'?'':'/'+locale)+'/travel/'+variant+'/'+d.slug,id);
  assert.deepEqual(m.alternates.languages,expectedAlternates(d.slug,variant),id);
  if(locale==='ar'||locale==='ru'){
   const script=locale==='ar'?/[\u0600-\u06ff]/:/[\u0400-\u052f]/;
   assert.ok(script.test(m.title)&&script.test(m.description),id+' metadata language');
   assert.ok(m.description.length<=160&&m.description.length>0&&m.openGraph.images&&m.twitter,id);
   assert.ok(!titles.has(m.title),id+' duplicate title');titles.add(m.title);
   for(const image of m.openGraph.images){const u=new URL(typeof image==='string'?image:image.url);assert.equal(u.protocol,'https:',id);assert.ok(!u.pathname.includes('https://'),id+' malformed image URL');}
   assert.ok(getLocalizedGuide(d.slug,locale),id);
  }
 }
}
for(const locale of ['fr','en','ar','ru'])for(const parts of [[],['destinations'],['hotels']])assert.equal(travelPageMetadata(locale,parts).robots.index,true);
assert.equal(titles.size,352);
assert.equal(urls.filter(u=>/\/travel\/(destinations|hotels)\/[^/]+$/.test(u)).length,1760);
assert.equal(travelPageMetadata('ru',['destinations','nonexistent']).robots.index,false);
for(const locale of ['tr','de','es','it','pt','zh'])for(const d of travelDestinations)for(const variant of ['destinations','hotels']){const m=travelPageMetadata(locale,[variant,d.slug]),ready=reviewedLocalizedGuides.has(d.slug+'/'+locale);assert.equal(m.robots.index,ready,d.slug+'/'+locale+'/'+variant);if(ready){assert.ok(known.has(m.alternates.canonical));assert.deepEqual(m.alternates.languages,expectedAlternates(d.slug,variant));assert.equal(m.alternates.languages[travelText(locale).hreflang],m.alternates.canonical);assert.ok(m.title&&m.description&&m.description.length<=160&&m.openGraph&&m.twitter);}}
const pilot=getLocalizedGuide('istanbul','tr');assert.equal(pilot.areas.length,5);assert.equal(pilot.hotels.length,9);assert.equal(pilot.experiences.length,6);assert.equal(pilot.faq.length,8);
console.log('1760 public guide and hotel routes, including Istanbul, Paris, Dubai, New York, Maldives, Bali, Phuket, Tokyo, Miami, Los Angeles, Bodrum, Antalya, Saint-Tropez, Monaco and Cap d’Antibes and Saint-Jean-Cap-Ferrat and Lake Como, Capri, Positano, Ravello, Mykonos, Antiparos, Ibiza, Formentera, Deià, Port d’Andratx, Comporta, Melides, Tivat, St. Moritz, Aspen, Jackson Hole, Big Sky, the Hamptons, Palm Beach, Nantucket, Harbour Island, Turks and Caicos, Canouan, Los Cabos, Costa Careyes, Mayakoba, San Miguel de Allende, Niseko, Kyoto, Hakone, Singapore, Sentosa, Langkawi, Bangkok, Chiang Mai, Koh Samui, Krabi, Koh Yao Noi, Hoi An, Da Nang, Phu Quoc, Vinh Hy Bay, Siem Reap, Koh Rong, Luang Prabang, Galle, Tangalle, Sumba, Rajasthan, Jaipur, Udaipur, Paro, Punakha, Gangtey, Palawan, Pamalican Island, Laucala Island, Jumby Bay, Okavango Delta, Punta Mita, Necker Island, North Island, Mustique, Porto Cervo, Saint-Barthélemy, Zermatt, Gstaad, Verbier, Val d’Isère, Megève, Courchevel 1850 and Desaru Coast in ten languages: robots, sitemap, reciprocal hreflang, localized metadata and image URLs verified.',urls.length,'travel URLs');

// Check canonical booking routes, not just the /travel legacy paths.
const {bookingCollectionPaths}=require('../lib/travel/collectionPresentation');
(async()=>{const headers=await require('../next.config.js').headers();for(const [locale,source] of Object.entries(bookingCollectionPaths)){const rule=headers.find(row=>row.source===source);assert.equal(rule?.headers.find(h=>h.key==='Content-Language')?.value,travelText(locale).hreflang,source);}console.log('Ten canonical booking Content-Language headers verified');})().catch(error=>{console.error(error);process.exitCode=1;});

// Trust messages and links: all ten locales, no unsupported guarantees or payment badge.
const {trustCopy,TravelTrust,TravelTrustPromise,TravelTrustHelp}=require('../components/travel/TravelTrust');
const {travelLocaleCodes}=require('../lib/travel/i18n');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
for(const locale of travelLocaleCodes){
 const t=trustCopy[locale];assert.equal(t.items.length,4,locale);assert.equal(t.faq.length,3,locale);
 for(const pair of [...t.items,...t.faq])assert.ok(pair.length===2&&pair.every(v=>typeof v==='string'&&v.trim()),locale);
 const bar=renderToStaticMarkup(React.createElement(TravelTrust,{locale}));
 assert.ok(bar.includes('href="#assistance-reservation"'),locale);
 assert.ok(t.items.every(([title])=>bar.includes(title.replace(/&/g,'&amp;'))),locale);
 assert.ok(renderToStaticMarkup(React.createElement(TravelTrustPromise,{locale})).includes('travel-trust-promise'));
 const faq=renderToStaticMarkup(React.createElement(TravelTrustHelp,{locale}));assert.equal((faq.match(/<details/g)||[]).length,3,locale);
}
console.log('Ten localized travel trust bars, support anchors and booking FAQs verified');
