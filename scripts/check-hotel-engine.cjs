// Offline regression tests. No network access, reservation or supplier credentials.
const {test}=require('node:test');
const assert=require('node:assert/strict');
process.env.NEXT_PUBLIC_VERCEL_ENV='preview';
const {parseStay,stayQuery,validHotelId}=require('../lib/travel/hotelEngineStay.ts');
const {hotelDetailFallback,hotelOfferCheckout}=require('../lib/travel/hotelEngineHandoff.ts');
const {hotelDistanceKm}=require('../lib/travel/hotelEngineDistance.ts');
const {hotelEnginePreviewEnabled}=require('../lib/travel/hotelEnginePreviewGuard.ts');
const {hotelCurrencies}=require('../lib/travel/hotelEngineCurrencies.ts');
const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
function query(overrides={}){return new URLSearchParams({language:'fr',checkin:day(10),checkout:day(12),hotelId:'lp71a80',name:'Raffles Istanbul',kind:'hotel',currency:'EUR',occupancies:JSON.stringify([{adults:2,children:[4,0]},{adults:1,children:[]}]),...overrides});}
test('round trip preserves exact hotel and multiroom ages',()=>{const s=parseStay(query());assert.ok(s);assert.deepEqual(parseStay(stayQuery(s)),s);assert.deepEqual(s.rooms,[{adults:2,children:[4,0]},{adults:1,children:[]}]);});
test('all configured currencies and ten languages round trip',()=>{for(const language of ['fr','en','ru','ar','de','tr','es','pt','it','zh'])for(const currency of hotelCurrencies){const s=parseStay(query({language,currency}));assert.ok(s);assert.equal(s.currency,currency);assert.equal(s.locale,language);}});
test('reject malformed dates, IDs, locale, currency, occupancy and redirects',()=>{for(const bad of [{checkin:day(-1)},{checkout:day(10)},{checkout:day(42)},{hotelId:'https://other.example'},{placeId:'../other'},{language:'xx'},{currency:'XXX'},{occupancies:'{}'},{occupancies:'[{"adults":0,"children":[]}]'},{occupancies:'[{"adults":2,"children":[18]}]'},{occupancies:'[{"adults":2,"children":[null]}]'},{occupancies:'[{"adults":13,"children":[]}]'}])assert.equal(parseStay(query(bad)),null,JSON.stringify(bad));assert.equal(validHotelId('../lp71a80'),false);});
test('city search does not require an invented hotel ID',()=>{const s=parseStay(query({hotelId:'',kind:'place',placeId:'ChIJawhoAASnyhQR0LABvJj-zOE',name:'İstanbul'}));assert.ok(s);assert.equal(s.hotelId,'');assert.equal(s.name,'İstanbul');});
test('fallback retains exact hotel, dates, currency, rooms and ages; no booking path',()=>{const s=parseStay(query({language:'zh',currency:'JPY'}));const u=new URL(hotelDetailFallback(s,s.hotelId,'TR',['BI','BI']));assert.equal(u.origin,'https://booking.bosphoras.com');assert.equal(u.pathname,'/hotels/lp71a80');assert.equal(u.searchParams.get('language'),'zh');assert.equal(u.searchParams.get('currency'),'JPY');assert.equal(u.searchParams.get('rooms'),'2');assert.equal(u.searchParams.get('adults'),'3');assert.deepEqual(JSON.parse(Buffer.from(u.searchParams.get('occupancies'),'base64').toString()),s.rooms);assert.equal(u.searchParams.get('needBreakfast'),'1');assert.equal(u.searchParams.get('clientReference'),'bosphoras_search');assert.equal(u.searchParams.has('offerId'),false);assert.equal(hotelDetailFallback(s,'../bad','TR'),null);const mixed=new URL(hotelDetailFallback(s,s.hotelId,'TR',['BI','HB']));assert.equal(mixed.searchParams.has('needBreakfast'),false);});
test('distance is straight line and missing coordinates remain unknown',()=>{assert.equal(hotelDistanceKm({latitude:41,longitude:29},{latitude:41,longitude:29}),0);assert.ok(Math.abs(hotelDistanceKm({latitude:41,longitude:29},{latitude:42,longitude:29})-111.2)<0.2);assert.equal(hotelDistanceKm({latitude:null,longitude:29},{latitude:41,longitude:29}),null);assert.equal(hotelDistanceKm({latitude:0,longitude:0},{latitude:41,longitude:29}),null);});
test('new engine cannot activate in production or on an unrelated branch',()=>{const vars=['VERCEL_ENV','VERCEL_GIT_COMMIT_REF','HOTEL_ENGINE_PREVIEW_DISABLED'];const old=Object.fromEntries(vars.map(k=>[k,process.env[k]]));try{process.env.VERCEL_ENV='production';process.env.VERCEL_GIT_COMMIT_REF='preview-hotel-engine';assert.equal(hotelEnginePreviewEnabled(),false);process.env.VERCEL_ENV='preview';process.env.VERCEL_GIT_COMMIT_REF='main';assert.equal(hotelEnginePreviewEnabled(),false);process.env.VERCEL_GIT_COMMIT_REF='preview-hotel-engine';process.env.HOTEL_ENGINE_PREVIEW_DISABLED='true';assert.equal(hotelEnginePreviewEnabled(),false);process.env.HOTEL_ENGINE_PREVIEW_DISABLED='false';assert.equal(hotelEnginePreviewEnabled(),true);process.env.VERCEL_GIT_COMMIT_REF='preview-club-ux-20261225';assert.equal(hotelEnginePreviewEnabled(),true);process.env.VERCEL_ENV='production';assert.equal(hotelEnginePreviewEnabled(),false);}finally{for(const k of vars){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k];}}});

const {displayHotelPrice}=require('../lib/travel/hotelEnginePrice.ts');
test('public reference respects SSP without exposing lower price or inventing markup',()=>{assert.deepEqual(displayHotelPrice(80,100),{amount:100,referenceOnly:true});assert.deepEqual(displayHotelPrice(100,100),{amount:100,referenceOnly:false});assert.deepEqual(displayHotelPrice(105,100),{amount:105,referenceOnly:false});assert.deepEqual(displayHotelPrice(99.999,100),{amount:100,referenceOnly:true});assert.equal(displayHotelPrice(0,100),null);assert.equal(displayHotelPrice(100,NaN),null);});

const {previewHotelEditHref}=require('../lib/travel/hotelEngineNavigation.ts');
test('editing exact hotel retains detail and original destination context; new hotel goes to results',()=>{const result='/travel/search?'+query({placeId:'lp71a80',hotelId:'lp71a80'}).toString();const old='placeId=ChIJawhoAASnyhQR0LABvJj-zOE&name=Istanbul&kind=place&page=2&diagnostics=1';const path=previewHotelEditHref(result,'lp71a80',old);const u=new URL(path,'https://example.test');assert.equal(u.pathname,'/travel/hotel/lp71a80');assert.equal(u.searchParams.get('placeId'),'ChIJawhoAASnyhQR0LABvJj-zOE');assert.equal(u.searchParams.get('name'),'Istanbul');assert.equal(u.searchParams.get('kind'),'place');assert.equal(u.searchParams.get('page'),'2');assert.equal(u.searchParams.get('hotelId'),null);assert.equal(u.searchParams.get('occupancies'),query().get('occupancies'));assert.equal(previewHotelEditHref(result,'lp123',old),result);assert.equal(previewHotelEditHref(result,'../bad',old),result);});

const {hotelScore}=require('../lib/travel/hotelEngineScores.ts');
test('invalid supplier rating or stars remain unknown',()=>{assert.equal(hotelScore(4.5,5),4.5);assert.equal(hotelScore(9.2,10),9.2);for(const v of [null,undefined,'9',NaN,Infinity,-1,0,11])assert.equal(hotelScore(v,10),null);assert.equal(hotelScore(6,5),null);});

const {matchingHotelRate}=require('../lib/travel/hotelEngineRateFilters.ts');
test('rate filters and budget match one offer; never show cheaper unrelated meal plan',()=>{const basic={price:100,board:'RO',payments:['NUITEE_PAY'],refundable:false,verified:true,reference:false};const breakfast={price:150,board:'BI',payments:['PROPERTY_PAY'],refundable:true,verified:true,reference:false};const ref={price:120,board:'BI',payments:[],refundable:false,verified:false,reference:true};const all=[basic,breakfast,ref];const criteria={board:'BI',payment:'',refund:false,priced:false,budget:'',nightly:'',nights:2};assert.equal(matchingHotelRate(all,criteria),ref);assert.equal(matchingHotelRate(all,{...criteria,priced:true}),breakfast);assert.equal(matchingHotelRate(all,{...criteria,payment:'PROPERTY_PAY',budget:'130'}),undefined);assert.equal(matchingHotelRate(all,{...criteria,refund:true,nightly:'70'}),undefined);assert.equal(matchingHotelRate(all,{...criteria,payment:'NUITEE_PAY'}),undefined);});

const {selectedHotelFirst}=require('../lib/travel/hotelEngineList.ts');
test('exact hotel is first once, with other results in the same list and sorted order preserved',()=>{
 const list=[{id:'lp2',price:70},{id:'lp3',price:80},{id:'lp1',price:100},{id:'lp1',price:200},{id:'lp4',price:300}];
 assert.deepEqual(selectedHotelFirst(list,'lp1',h=>h.id).map(h=>h.id),['lp1','lp2','lp3','lp4']);
 assert.equal(selectedHotelFirst(list,'lp1',h=>h.id)[0].price,100);
 assert.deepEqual(selectedHotelFirst(list,'absent',h=>h.id).map(h=>h.id),['lp2','lp3','lp1','lp4']);
 assert.deepEqual(selectedHotelFirst([], 'lp1', h=>h.id),[]);
});

const {commonRoomBoard,filterRoomOfferGroups}=require('../lib/travel/hotelEngineRoomOffers.ts');
test('room comparison filters the entire hotel and never combines conditions from different offers',()=>{
 const choice=(key,boards,price,payments=[],refundable=false,complete=true)=>({key,boards,price,payments,refundable,complete});
 const groups=[{key:'standard',choices:[choice('basic',['RO','RO'],150,['NUITEE_PAY']),choice('breakfast',['BI','BI'],240,['PROPERTY_PAY'],true),choice('mixed',['BI','RO'],190,['PROPERTY_PAY'],true)]},{key:'suite',choices:[choice('suite',['BI','BI'],350,['PROPERTY_PAY'],true),choice('unknown',['BI','BI'],null,[],false,false),choice('reference',['BI','BI'],100,[],false,false)]}];
 const all={board:'',payment:'',refund:false,complete:false,sort:'asc'};
 assert.equal(commonRoomBoard(['BI','RO']),'');assert.equal(commonRoomBoard(['BI','BI']),'BI');assert.equal(commonRoomBoard([]),'');
 assert.deepEqual(filterRoomOfferGroups(groups,{...all,board:'BI',payment:'PROPERTY_PAY',refund:true}).map(g=>[g.key,g.choices.map(c=>c.key)]),[['standard',['breakfast']],['suite',['suite']]]);
 assert.deepEqual(filterRoomOfferGroups(groups,{...all,board:'BI',payment:'NUITEE_PAY'}),[]);
 assert.deepEqual(filterRoomOfferGroups(groups,{...all,complete:true}).flatMap(g=>g.choices.map(c=>c.key)),['basic','mixed','breakfast','suite']);
 assert.deepEqual(filterRoomOfferGroups(groups,{...all,sort:'desc'})[0].choices.map(c=>c.key),['suite','reference','unknown']);
 assert.equal(groups[1].choices[0].key,'suite');
});

const {parseHotelMapArea,hotelMapSearchHref,project,unproject,mapScreenPoint,panMap,zoomMapAt,fitHotelMap,areaFromView,visibleMapTiles,scaledMapTiles,hasHotelCoordinates}=require('../lib/travel/hotelEngineMap.ts');
test('area search retains stay, clears exact hotel and destination, and accepts only bounded coordinates and radius',()=>{
 const s=parseStay(query());const start=stayQuery(s);start.set('page','3');start.set('selectedHotelId',s.hotelId);start.set('nationality','FR');
 const u=new URL(hotelMapSearchHref(start.toString(),{lat:41.05,lng:29,radius:5000},'Zone de la carte'),'https://example.test');
 const a=parseStay(u.searchParams);assert.ok(a);assert.equal(a.hotelId,'');assert.equal(a.placeId,'');assert.equal(a.name,'Zone de la carte');assert.deepEqual(a.rooms,s.rooms);assert.equal(a.currency,s.currency);assert.equal(a.checkin,s.checkin);assert.equal(u.searchParams.get('page'),null);assert.equal(u.searchParams.get('nationality'),'FR');assert.deepEqual(a.mapArea,{lat:41.05,lng:29,radius:5000});assert.deepEqual(parseStay(stayQuery(a)),a);
 assert.equal(parseStay(new URLSearchParams({...Object.fromEntries(u.searchParams),mapRadius:'99999999'})),null);assert.equal(parseHotelMapArea(new URLSearchParams('mapLat=NaN&mapLng=29&mapRadius=5000')),null);assert.equal(parseHotelMapArea(new URLSearchParams('mapLat=41&mapRadius=5000')),null);assert.equal(parseHotelMapArea(new URLSearchParams()),undefined);assert.equal(hasHotelCoordinates(0,0),false);assert.equal(hasHotelCoordinates(null,29),false);
});
test('map projection handles zoom, viewport radius, wrap at date line and bounded visible tiles',()=>{
 const point={lat:41.05,lng:29},view={...point,zoom:13},size={width:800,height:450};const pixel=project(point,13),back=unproject(pixel,13);assert.ok(Math.abs(back.lat-point.lat)<1e-8);assert.ok(Math.abs(back.lng-point.lng)<1e-8);assert.deepEqual(mapScreenPoint(point,view,size),{x:400,y:225});assert.ok(panMap(view,100,0).lng<view.lng);
 const a=areaFromView(view,size);assert.ok(a&&a.radius>=1000&&a.radius<=50000);assert.equal(areaFromView({...view,zoom:2},size),null);assert.ok(visibleMapTiles(view,size).length<=20);assert.ok(visibleMapTiles({lat:0,lng:179.99,zoom:4},size).every(t=>t.x>=0&&t.x<16&&t.y>=0&&t.y<16));const fit=fitHotelMap([{lat:0,lng:179.9},{lat:0,lng:-179.9}],size);assert.ok(Math.abs(fit.lng)>179&&fit.zoom>=9);
});

const {hotelFilterKey,hotelViewKey,filtersForNewArea,filterCount}=require('../lib/travel/hotelEngineView.ts');
test('filters persist by full stay across pagination and return, while map viewport is scoped to the page',()=>{
 const ctx='hotelId=lp71a80&checkin=2027-02-12&currency=TRY&language=ar';
 assert.equal(hotelFilterKey(ctx+'&page=2&returnHotel=lp71a80&diagnostics=1'),hotelFilterKey(ctx));
 assert.notEqual(hotelViewKey(ctx+'&page=2'),hotelViewKey(ctx));
 assert.notEqual(hotelFilterKey(ctx),hotelFilterKey(ctx.replace('TRY','EUR')));
});
test('new geographic zone preserves compatible filters, clearing incompatible hotel and distance filters',()=>{
 const original={name:'Raffles',budget:'2400',stars:'4',refund:true,priced:false,sort:'5',nightly:'',minRating:'8',amenities:['Pool'],maxDistance:'2',board:'BI',payment:'PROPERTY_PAY'};
 const next=filtersForNewArea(original);
 assert.deepEqual(next,{...original,name:'',maxDistance:'',sort:'0'});
 assert.equal(original.name,'Raffles');assert.equal(filterCount(next),7);
});
const {hotelUxWords}=require('../components/travel/hotelUxWords.ts');
test('all ten hotel UI languages have complete localized strings',()=>{
 for(const locale of ['fr','en','tr','de','es','it','pt','ru','ar','zh']){
  const copy=hotelUxWords(locale);assert.equal(Object.keys(copy).length,29);
  assert.ok(Object.values(copy).every(v=>typeof v==='string'&&v.trim()));
 }
});



test('pinch zoom preserves the geography beneath its screen anchor',()=>{const view={lat:41.05,lng:29,zoom:12},size={width:900,height:700},point={lat:41.08,lng:29.04};const anchor=mapScreenPoint(point,view,size);const zoomed=zoomMapAt(view,14,anchor,size);const after=mapScreenPoint(point,zoomed,size);assert.ok(Math.abs(after.x-anchor.x)<1e-6);assert.ok(Math.abs(after.y-anchor.y)<1e-6);assert.equal(zoomed.zoom,14);});

test('raster fallback scales tiles continuously at fractional pinch zoom',()=>{const size={width:900,height:700},v={lat:41.05,lng:29,zoom:13.5};const tiles=scaledMapTiles(v,size);assert.ok(tiles.length>0);assert.ok(tiles.every(t=>Number.isInteger(t.zoom)&&t.zoom===13&&Math.abs(t.length-256*Math.sqrt(2))<1e-8));assert.ok(tiles.some(t=>t.left<=450&&t.left+t.length>=450&&t.top<=350&&t.top+t.length>=350));});


const {hotelDescriptionText,uniqueHotelPhotos}=require('../lib/travel/hotelEngineContent.ts');
test('supplier descriptions are readable safe text and resized duplicates collapse',()=>{
 assert.equal(hotelDescriptionText('<p>Welcome &amp; enjoy.</p><p>Pool<br/>Spa</p><script>alert(1)</script>'),'Welcome & enjoy.\n\nPool\nSpa');
 assert.equal(hotelDescriptionText('&lt;p&gt;Hôtel &amp;nbsp; élégant&lt;/p&gt;'),'Hôtel élégant');
 assert.deepEqual(uniqueHotelPhotos(['https://example.test/photo.jpg?w=100','https://example.test/photo.jpg?w=1000','https://example.test/other.jpg']),['https://example.test/photo.jpg?w=100','https://example.test/other.jpg']);
});
const {listingRate,mergeListingHotels,nextCatalogueOffset}=require('../lib/travel/hotelEngineListing.ts');
test('map pagination accumulates every distinct hotel until the supplier is exhausted',()=>{
 let hotels=[];for(let offset=0;offset<400;offset+=40){hotels=mergeListingHotels(hotels,Array.from({length:40},(_,i)=>({id:'lp'+(offset+i)})));assert.equal(nextCatalogueOffset(offset,40,true),offset+40);}
 assert.equal(hotels.length,400);assert.equal(mergeListingHotels(hotels,[{id:'lp0'},{id:'lp400'}]).length,401);
 assert.equal(nextCatalogueOffset(400,0,false),null);assert.equal(nextCatalogueOffset(400,12,false),null);assert.equal(nextCatalogueOffset(100000,40,true),100040);
});
test('listing rates never invent total or club price when fees are incomplete',()=>{
 const offer={id:'o',roomNames:['Room'],board:['Breakfast'],boardCodes:['BI'],paymentTypes:['NUITEE_PAY'],mappedIds:['1'],amount:100,referenceOnly:false,currency:'EUR',feesKnown:true,fees:[{amount:20,currency:'EUR',description:'tax'}],cancellation:[{tag:'RFN',policies:[]}]};
 assert.deepEqual(listingRate(offer,108,false),{amount:120,price:120,board:'BI',boardName:'Breakfast',payments:['NUITEE_PAY'],refundable:true,nonRefundable:false,verified:true,reference:false,feesUnknown:false,clubAmount:108,clubIndicative:false});
 const partial=listingRate({...offer,feesKnown:false},90,true);assert.equal(partial.price,null);assert.equal(partial.amount,100);assert.equal(partial.clubAmount,null);assert.equal(partial.feesUnknown,true);
 const reference=listingRate({...offer,referenceOnly:true},90);assert.equal(reference.reference,true);assert.equal(reference.clubAmount,null);assert.equal(reference.board,'');
});

test('viewport limits rendering to 50 ranked hotels, retains selected visible hotel, and changes with zoom',()=>{
 const {viewportHotels,MAP_VISIBLE_HOTELS}=require('../lib/travel/hotelEngineMap.ts');
 const window={view:{lat:41.05,lng:29,zoom:13},size:{width:800,height:600}};
 const hotels=Array.from({length:300},(_,i)=>({id:'lp'+i,latitude:41.05+(i%15)*.001,longitude:29+(i%20)*.001}));
 hotels.push({id:'outside',latitude:40,longitude:28},{id:'unknown',latitude:null,longitude:null});
 const visible=viewportHotels(hotels,window,['lp299']);assert.equal(MAP_VISIBLE_HOTELS,50);assert.equal(visible.length,MAP_VISIBLE_HOTELS);assert.equal(visible[0].id,'lp299');assert.ok(!visible.some(h=>h.id==='outside'||h.id==='unknown'));
 const shifted=viewportHotels(hotels,{...window,view:{lat:40,lng:28,zoom:14}});assert.deepEqual(shifted.map(h=>h.id),['outside']);
 assert.ok(viewportHotels(hotels,{...window,view:{...window.view,zoom:18}}).length<visible.length);
});

const {catalogueCriteria,rateSupplierCriteria,curateFacilities,starValues,MEAL_GROUPS,PROPERTY_TYPES}=require('../lib/travel/hotelEngineFacets.ts');
test('native supplier filters are bounded, combine equipment with AND and property types with OR',()=>{
 const q=new URLSearchParams({facilityIds:'12,45,12,abc,-3',hotelTypeIds:'204,219,999',starRating:'4.0,4.5,5.0,9.0',minRating:'9',accessible:'1',filterName:' Hilton '});
 assert.deepEqual(catalogueCriteria(q),{facilityIds:'12,45',strictFacilitiesFiltering:'true',hotelTypeIds:'204,219',starRating:'4.0,4.5,5.0',minRating:'9',advancedAccessibilityOnly:'true',hotelName:'Hilton'});
 assert.deepEqual(catalogueCriteria(new URLSearchParams('minRating=99&hotelTypeIds=999&facilityIds=abc&starRating=9.0')),{});assert.deepEqual(starValues(['4','5']),['4.0','4.5','5.0']);assert.deepEqual(starValues([]),[]);
});
test('curated equipment comes only from real dictionary entries, not misleading name substrings',()=>{
 const raw=[{facility_id:12,facility:'Pool table'},{facility_id:13,facility:'Swimming pool',translation:[{lang:'fr',facility:'Piscine'}]},{facility_id:14,facility:'Spa/wellness center',translation:[{lang:'fr',facility:'Spa'}]},{facility_id:15,facility:'Fitness center'},{facility_id:16,facility:'Airport shuttle'},{facility_id:17,facility:'Children\'s pool'}];
 const values=curateFacilities(raw,'fr');assert.deepEqual(values.map(x=>[x.id,x.key,x.label]),[['13','pool','Piscine'],['14','spa','Spa'],['15','gym','Fitness center'],['16','shuttle','Airport shuttle']]);
 assert.deepEqual(curateFacilities([{facility:'Swimming pool',facility_id:'<bad>'}],'fr'),[]);
});
test('meal groups, deferred pay and Club criteria must match the same verified offer',()=>{
 const all=[{price:100,board:'RO',payments:['PROPERTY_PAY'],refundable:true,verified:true,reference:false,clubAmount:90},{price:130,board:'BI',payments:['NUITEE_PAY'],refundable:true,verified:true,reference:false,clubAmount:117},{price:150,board:'HB',payments:['CREDIT_CARD_SCHEDULED'],refundable:true,verified:true,reference:false,clubAmount:135}];
 const criteria={board:MEAL_GROUPS.breakfast.join(','),payment:'PROPERTY_PAY,CREDIT_CARD_SCHEDULED',refund:true,priced:true,budget:'',nightly:'',nights:3,club:true};
 assert.equal(matchingHotelRate(all,criteria),all[2]);assert.equal(matchingHotelRate(all,{...criteria,budget:'140'}),undefined);assert.equal(matchingHotelRate([{...all[2],clubAmount:null}],criteria),undefined);
 assert.deepEqual(rateSupplierCriteria(new URLSearchParams({rateBoard:'BI,HB,INVALID,BI',rateRefund:'1'})),{boardType:'BI,HB',refundableRatesOnly:true});
});
test('filter copy covers the full catalogue type list in all ten languages',()=>{
 const {hotelFilterCopy}=require('../components/travel/hotelFilterCopy.ts');
 for(const lang of ['fr','en','tr','de','es','it','pt','ru','ar','zh'])assert.equal(hotelFilterCopy(lang).length,25+PROPERTY_TYPES.length);
});
test('native property filters are sent to the same supplier catalogue for both destination and geographic searches',async()=>{
 const {hotelSearchPage}=require('../lib/travel/hotelEngineSupplier.ts');
 const savedFetch=global.fetch,oldKey=process.env.NUITEE_API_KEY;const urls=[];
 const sample={id:'lp44',name:'Matched hotel',latitude:41,longitude:29,stars:4,rating:9.2};
 try{
  process.env.NUITEE_API_KEY='mock-no-network';
  global.fetch=async url=>{const u=new URL(url);urls.push(u);return new Response(JSON.stringify({data:u.pathname.endsWith('/data/hotel')?{id:'lp71a80',name:'Original hotel',latitude:41,longitude:29,stars:5,rating:9.8}:[sample]}),{status:200});};
  const st=parseStay(query()),filters={facilityIds:'12',strictFacilitiesFiltering:'true',hotelTypeIds:'204',starRating:'4.0',minRating:'9'};
  const nearby=await hotelSearchPage(st,0,filters);assert.deepEqual(nearby.hotels.map(h=>h.id),['lp44']);assert.equal(nearby.selectedId,'');
  const area=await hotelSearchPage({...st,mapArea:{lat:41,lng:29,radius:3000}},0,filters);assert.deepEqual(area.hotels.map(h=>h.id),['lp44']);
  for(const u of urls.filter(u=>u.pathname.endsWith('/data/hotels')))for(const [key,value] of Object.entries(filters))assert.equal(u.searchParams.get(key),value);
  assert.equal(urls.filter(u=>u.pathname.endsWith('/data/hotels')).length,2);assert.equal(urls[0].searchParams.get('facilityIds'),null);
 }finally{global.fetch=savedFetch;if(oldKey===undefined)delete process.env.NUITEE_API_KEY;else process.env.NUITEE_API_KEY=oldKey;}
});


const {hotelCardFacts,hotelCardHeading,hotelRatingRemark}=require('../components/travel/hotelCardFacts.ts');
test('result card facts reflect only the displayed offer, never imply free cancellation for refundable tags',()=>{
 const rate={board:'BI',boardName:'Breakfast',reference:false,refund:false,refundable:true,nonRefundable:false,payments:['PROPERTY_PAY','NUITEE_PAY','PROPERTY_PAY']};
 const notes=hotelCardFacts(rate,'fr');
 assert.deepEqual(notes.map(n=>n.kind),['board','cancellation','payment']);
 assert.equal(notes[0].text,'Petit-déjeuner inclus');
 assert.equal(notes[1].text,'Remboursable selon conditions');
 assert.equal(notes[1].tone,'positive');
 assert.equal(notes[2].text,'Sur place');
 assert.deepEqual(hotelCardFacts({...rate,payments:['NUITEE_PAY']},'fr').map(n=>n.kind),['board','cancellation']);
 assert.equal(hotelCardFacts({...rate,payments:['NUITEE_PAY','CREDIT_CARD_SCHEDULED']},'fr').find(n=>n.kind==='payment').text, 'Carte débitée ultérieurement');
 assert.equal(hotelCardFacts({...rate,nonRefundable:true},'fr')[1].text,'Non remboursable');
 assert.deepEqual(hotelCardFacts({...rate,reference:true},'fr').map(n=>n.kind),['unknown']);
 assert.deepEqual(hotelCardFacts(undefined,'fr').map(n=>n.kind),['unknown']);
 assert.equal(hotelRatingRemark(9.8,'fr'),'Merveilleux');
 assert.equal(hotelRatingRemark(8.1,'fr'),'Très bien');
 assert.equal(hotelRatingRemark(6.5,'fr'),'');
 assert.equal(hotelRatingRemark(null,'fr'),'');
 for(const locale of ['fr','en','ru','ar','de','tr','es','pt','it','zh']){
  assert.ok(hotelCardHeading(locale).trim());assert.ok(hotelRatingRemark(9,locale).trim());
  assert.ok(hotelCardFacts(rate,locale).every(f=>f.text.trim()));
  assert.ok(!hotelCardFacts({...rate,payments:['NUITEE_PAY']},locale).some(f=>f.kind==='payment'));
 }
});

test('checkout preserves the selected offer without forwarding simulated prices or changing occupancy',()=>{
 const stay=parseStay(query({currency:'EUR',language:'fr'}));
 const offer={id:'rate+opaque/abc==&currency=USD',referenceOnly:false,currency:'EUR',roomNames:stay.rooms.map(()=>'Deluxe')};
 const u=new URL(hotelOfferCheckout(stay,offer));
 assert.equal(u.origin,'https://booking.bosphoras.com');
 assert.equal(u.pathname,'/booking');
 assert.equal(u.searchParams.get('offerId'),offer.id);
 assert.equal(u.searchParams.get('language'),'fr');
 assert.equal(u.searchParams.get('currency'),'EUR');
 assert.deepEqual([...u.searchParams.keys()],['offerId','language','currency','clientReference']);
 for(const invalid of [{id:''},{id:'a'.repeat(12000)},{referenceOnly:true},{currency:'USD'},{roomNames:[]}]){
  assert.equal(hotelOfferCheckout(stay,{...offer,...invalid}),null);
 }
});

const {readRoomCriteria,writeRoomCriteria}=require('../lib/travel/hotelEngineRoomOffers.ts');
test('selection survives list, map, checkout and back including meal groups and maximum total',()=>{
 const q=new URLSearchParams('language=fr&currency=EUR');
 const c={refund:true,complete:true,board:'BI,HB,AI',payment:'NUITEE_PAY,PROPERTY_PAY',max:1800,sort:'desc'};
 assert.deepEqual(readRoomCriteria(writeRoomCriteria(q,c)),c);
 const item={key:'1',price:1200,complete:true,boards:['HB'],payments:['NUITEE_PAY'],refundable:true,direct:true};
 const rows=[item,{...item,price:900,refundable:false},{...item,boards:['RO']},{...item,price:1900},{...item,payments:[]}];
 assert.deepEqual(filterRoomOfferGroups([{key:'a',choices:rows}],readRoomCriteria(q))[0].choices,[item]);
 assert.equal(writeRoomCriteria(q,{refund:false,complete:false,board:'',payment:'',sort:'asc'}).toString(),'language=fr&currency=EUR');
});
test('prefer verified offers when the other price is indicative',()=>{
 const a={key:'a',price:75,complete:false,boards:[],payments:[],refundable:false,direct:false};
 const b={...a,key:'b',price:100,complete:true,direct:true};
 assert.equal(filterRoomOfferGroups([{key:'1',choices:[a]},{key:'2',choices:[b]}],readRoomCriteria(new URLSearchParams()))[0].key,'2');
 const verified={...b,board:'BI',verified:true,reference:false};
 assert.equal(matchingHotelRate([{...verified,price:75,verified:false,reference:true},verified],{board:'BI',nights:1},true),verified);
});

test('explicit null taxes means included; absent or invalid taxes remain unknown; public floor stays enforced',async()=>{
 const {rates}=require('../lib/travel/hotelEngineSupplier.ts');
 const {listingRate}=require('../lib/travel/hotelEngineListing.ts');
 const savedFetch=global.fetch,oldKey=process.env.NUITEE_API_KEY;
 const stay=parseStay(query({occupancies:JSON.stringify([{adults:2,children:[]}])}));
 const offer=(id,taxes,floor=100)=>({offerId:id,offerRetailRate:{amount:100,currency:'EUR'},suggestedSellingPrice:{amount:floor,currency:'EUR'},rates:[{name:'Double',boardType:'RO',retailRate:{taxesAndFees:taxes},cancellationPolicies:{refundableTag:'NRFN'}}]});
 try{
  process.env.NUITEE_API_KEY='mock-no-network';
  global.fetch=async()=>new Response(JSON.stringify({data:[{hotelId:stay.hotelId,roomTypes:[offer('null',null),offer('empty',[]),offer('absent',undefined),offer('malformed',[{}]),offer('negative',[{included:false,amount:-10,currency:'EUR'}]),offer('other-currency',[{included:false,amount:10,currency:'USD'}]),offer('external',[{included:false,amount:20,currency:'EUR'}]),offer('reference',null,120)]}]}),{status:200});
  const choices=new Map((await rates(stay,[stay.hotelId],'FR',true)).get(stay.hotelId).map(o=>[o.id,o]));
  for(const id of ['null','empty','external'])assert.equal(choices.get(id).feesKnown,true,id);
  for(const id of ['absent','malformed','negative','other-currency','reference'])assert.equal(choices.get(id).feesKnown,false,id);
  assert.equal(listingRate(choices.get('null')).price,100);
  assert.equal(listingRate(choices.get('external')).price,120);
  assert.equal(listingRate(choices.get('reference')).price,120);
  assert.equal(choices.get('reference').referenceOnly,true);
 }finally{global.fetch=savedFetch;if(oldKey===undefined)delete process.env.NUITEE_API_KEY;else process.env.NUITEE_API_KEY=oldKey;}
});

test('Club quote binds the stay, exact room terms, net and ten percent total including fixed fees',async()=>{
 const {clubProof,memberOffer}=require('../lib/travel/clubHotelQuote.ts');
 const old={...process.env},saved=global.fetch;
 try{
  Object.assign(process.env,{VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'preview-club-ux-20261225',NUITEE_API_KEY:'sand_offline',HOTEL_ENGINE_PREVIEW_DISABLED:'false'});
  const stay={hotelId:'lp123',currency:'EUR',checkin:day(10),checkout:day(12),guestNationality:'FR',occupancies:[{adults:2}]};
  const room={name:'King',boardType:'BI',cancellationPolicies:{refundableTag:'RFN'},retailRate:{taxesAndFees:[{included:false,amount:10,currency:'EUR'}]}};
  const offer={offerId:'public',rates:[room]};
  const proof=clubProof(stay,offer,100,10,20);
  assert.ok(proof);assert.equal(clubProof(stay,offer,100,10,10),undefined);
  let rate={...room,commission:{amount:9,currency:'EUR'}};
  global.fetch=async(url,options)=>{
   assert.equal(JSON.parse(options.body).margin,11.25);
   return Response.json({data:[{hotelId:'lp123',roomTypes:[{offerId:'member',offerRetailRate:{currency:'EUR',amount:89},rates:[rate]}]}]});
  };
  assert.deepEqual(await memberOffer(proof,'public',100,'EUR'),{id:'member',price:89,fees:10,penalties:[[]]});
  assert.equal(await memberOffer(proof,'other',100,'EUR'),null);
  assert.equal(await memberOffer(proof,'public',99,'EUR'),null);
  assert.equal(await memberOffer(proof,'public',100,'USD'),null);
  rate.boardType='RO';assert.equal(await memberOffer(proof,'public',100,'EUR'),null);
  rate.boardType='BI';rate.cancellationPolicies={refundableTag:'NRFN'};
  assert.equal(await memberOffer(proof,'public',100,'EUR'),null);
  process.env.VERCEL_ENV='production';assert.equal(await memberOffer(proof,'public',100,'EUR'),null);
 }finally{global.fetch=saved;for(const k of ['VERCEL_ENV','VERCEL_GIT_COMMIT_REF','NUITEE_API_KEY','HOTEL_ENGINE_PREVIEW_DISABLED'])if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k];}
});

test('Club exact-price regression for margin models and changed supplier terms',async()=>{
 const {clubProof,memberOffer}=require('../lib/travel/clubHotelQuote.ts');
 const old={...process.env},saved=global.fetch;
 try{
  Object.assign(process.env,{VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'preview-club-ux-20261225',NUITEE_API_KEY:'sand_offline',HOTEL_ENGINE_PREVIEW_DISABLED:'false'});
  const stay={hotelId:'lp123',currency:'EUR',checkin:day(10),checkout:day(13),guestNationality:'FR',occupancies:[{adults:2}]};
const room={name:'King',boardType:'BI',cancellationPolicies:{refundableTag:'RFN'},retailRate:{taxesAndFees:[]}};
const proof=clubProof(stay,{offerId:'public',rates:[room]},1572.59,0,250);
for(const model of ['gross','net','changed','fees','meal','ignored','lower','lower-then-exact','lower-and-exact','higher','outside']){
let n=0
global.fetch=async(url,opt)=>{
n++
let m=JSON.parse(opt.body).margin/100
let price=Number((model==='gross'?1322.59/(1-m):model==='ignored'?1572.59:1322.59*(1+m)).toFixed(2))
price=({lower:1415.31,'lower-then-exact':n===1?1415.31:1415.33,'lower-and-exact':1415.31,higher:1415.34,outside:1415.30})[model]??price
const offer=(amount,id)=>({offerId:id,offerRetailRate:{amount,currency:'EUR'},rates:[{...room,boardType:model==='meal'?'RO':'BI',retailRate:{taxesAndFees:model==='fees'?[{included:false,amount:10}]:[]},commission:{amount:amount-1322.59+(model==='changed'?1:0),currency:'EUR'}}]});
return Response.json({data:[{hotelId:'lp123',roomTypes:[offer(price,'member'),...(model==='lower-and-exact'?[offer(1415.33,'exact')]:[])]}]})}
let result=await memberOffer(proof,'public',1572.59,'EUR')

assert.equal(result?.price,['net','gross','lower-then-exact','lower-and-exact'].includes(model)?1415.33:model==='lower'?1415.31:undefined)
if(model==='lower-then-exact')assert.equal(n,2);
if(model==='lower-and-exact'){assert.equal(n,1);assert.equal(result.id,'exact');}
if(model==='lower')assert(n>=2);
assert(n<=3)
}
 }finally{global.fetch=saved;for(const k of ['VERCEL_ENV','VERCEL_GIT_COMMIT_REF','NUITEE_API_KEY','HOTEL_ENGINE_PREVIEW_DISABLED'])if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k];}
});

const {sandboxBookingId,sandboxClientReference,sandboxBookingResult,sandboxLookupResult}=require('../lib/travel/sandboxBookingStatus.ts');
test('sandbox booking reference remains stable for one payment and differs for another',()=>{
 const id='a'.repeat(32);assert.equal(sandboxBookingId.test(id),true);assert.equal(sandboxClientReference(id),sandboxClientReference(id));assert.notEqual(sandboxClientReference(id),sandboxClientReference('b'.repeat(32)));
});
test('sandbox status exposes only exact, unique, confirmed or cancelled bookings',()=>{
 const id='a'.repeat(32),item={clientReference:sandboxClientReference(id),bookingId:'test_1',status:'CONFIRMED',holder:{email:'hidden'}};
 assert.deepEqual(sandboxLookupResult([item],id),{status:'confirmed',reference:'test_1'});
 assert.deepEqual(sandboxLookupResult([{...item,status:'CANCELLED'}],id),{status:'cancelled',reference:'test_1'});
 for(const rows of [[],[item,item],[{...item,clientReference:'other'}],[{...item,status:'PENDING'}],[{...item,bookingId:'<bad>'}],null])assert.deepEqual(sandboxLookupResult(rows,id),{status:'pending'});
 assert.deepEqual(sandboxBookingResult({bookingId:'test_1',status:'CONFIRMED'}),{status:'confirmed',reference:'test_1'});
 assert.deepEqual(sandboxBookingResult(null),{status:'pending'});
});

const {sandboxPaymentFingerprint,sandboxBookingLedger,bookSandboxOnce}=require('../lib/travel/sandboxBookingLedger.ts');
test('hotel ledger stores a keyed fingerprint, never the raw transaction',async()=>{
 const key=Buffer.alloc(32,1),calls=[],id='a'.repeat(32),raw='test-payment-1';
 const ledger=sandboxBookingLedger(async(name,args)=>{calls.push({name,args});return {data:true,error:null};},key);
 assert.equal(await ledger.prepare(id,raw,Date.now()+900000),true);
 assert.equal(await ledger.claim(id,raw),true);
 assert.equal(calls[0].args.p_fingerprint,calls[1].args.p_fingerprint);
 assert.equal(JSON.stringify(calls).includes(raw),false);
 assert.notEqual(sandboxPaymentFingerprint(raw,key),sandboxPaymentFingerprint(raw,Buffer.alloc(32,2)));
 assert.throws(()=>sandboxPaymentFingerprint('',key));
 assert.equal(await ledger.observe(id,{status:'pending'}),false);
});
test('one persistent claim across simultaneous callbacks authorizes exactly one Book',async()=>{
 let claimed=false,books=0,lookups=0;
 const claim=async()=>{if(claimed)return false;claimed=true;return true;};
 const book=async()=>{books++;return {bookingId:'test_1',status:'CONFIRMED'};};
 const lookup=async()=>{lookups++;return {status:'pending'};};
 await Promise.all([bookSandboxOnce(claim,book,lookup),bookSandboxOnce(claim,book,lookup),bookSandboxOnce(claim,book,lookup)]);
 assert.equal(books,1);assert.equal(lookups,2);
});
test('unavailable claim or ambiguous Book never causes another Book',async()=>{
 let books=0,lookups=0;
 const book=async()=>{books++;throw new Error('timeout');};
 const lookup=async()=>{lookups++;return {status:'pending'};};
 await bookSandboxOnce(async()=>{throw new Error('db');},book,lookup);
 await bookSandboxOnce(async()=>false,book,lookup);
 assert.equal(books,0);
 await bookSandboxOnce(async()=>true,book,lookup);
 await bookSandboxOnce(async()=>false,book,lookup);
 assert.equal(books,1);assert.equal(lookups,4);
});

test('public and Club prebook reject conflicting selling prices and changed offers',()=>{
 const {validatedPrebookPrice:price}=require('../lib/travel/sandboxBookingStatus.ts');
 const offer={price:1841.89,currency:'EUR'};
 const check=(change)=>price({...offer,...change},1841.89,'EUR',false);
 assert.equal(check({}),1841.89);
 assert.equal(check({sellingPriceToUser:1841.89}),1841.89);
 for(const change of [{priceChanged:true},{price:1841.90},{sellingPriceToUser:1841.88},{sellingPriceToUser:1841.90},{currency:'USD'},{price:NaN}])assert.equal(check(change),null);
 assert.equal(price({...offer,sellingPriceToUser:1800},1841.89,'EUR',true),1800);
 assert.equal(price(offer,1841.89,'EUR',true),null);
});
test('receipt ignores incomplete or unsafe references, and exposes no guest information',()=>{
 const {receiptStatus}=require('../lib/travel/sandboxBookingStatus.ts');
 for(const status of ['confirmed','cancelled'])assert.deepEqual(receiptStatus({status,reference:'ABC-1',email:'private'}),{status,reference:'ABC-1'});
 for(const bad of [null,{status:'confirmed'},{status:'cancelled',reference:'<script>'},{status:'paid',reference:'ABC'}])assert.deepEqual(receiptStatus(bad),{status:'pending'});
});

test('a lost claim response can safely resume the same attempt without replaying Book',async()=>{
 let claimed=false,books=0;
 const pending=async()=>({status:'pending'});
 const book=async()=>{books++;return {status:'CONFIRMED',bookingId:'ok'};};
 const first=await bookSandboxOnce(async()=>{throw new Error('db unavailable');},book,pending);
 assert.deepEqual(first,{result:{status:'pending'},retryClaim:true});
 const claim=async()=>{if(claimed)return false;claimed=true;return true;};
 const resumed=await bookSandboxOnce(claim,book,pending);
 assert.deepEqual(resumed,{result:{status:'confirmed',reference:'ok'},retryClaim:false});
 const duplicate=await bookSandboxOnce(claim,book,pending);
 assert.equal(duplicate.retryClaim,false);assert.equal(books,1);
 claimed=false;
 const ambiguous=await bookSandboxOnce(async()=>{claimed=true;throw Error('response lost');},book,pending);
 assert.equal(ambiguous.retryClaim,true);
 assert.equal((await bookSandboxOnce(claim,book,pending)).retryClaim,false);
 assert.equal(books,1);
});
test('an authoritative receipt supersedes a lost claim response',async()=>{
 const outcome=await bookSandboxOnce(async()=>{throw new Error('db');},async()=>{throw new Error('must not book');},async()=>({status:'confirmed',reference:'existing'}));
 assert.deepEqual(outcome,{result:{status:'confirmed',reference:'existing'},retryClaim:false});
});
