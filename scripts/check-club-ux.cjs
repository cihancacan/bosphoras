const {test}=require('node:test');
const assert=require('node:assert/strict');
const {visibleClubAmount,clubUiFixtureEnabled}=require('../lib/travel/clubPriceDisplay.ts');
const now=1000;
const q={amount:530,currency:'EUR',sameConditions:true,bookable:true,supplierVerified:true,publicDisplayAllowed:true,memberDisplayAllowed:true,validUntil:2000};
test('eligible public quote displays exact amount without calculation',()=>assert.equal(visibleClubAmount(580,'EUR',q,false,now),530));
test('private quotes require a verified member',()=>{const p={...q,publicDisplayAllowed:false};assert.equal(visibleClubAmount(580,'EUR',p,false,now),null);assert.equal(visibleClubAmount(580,'EUR',p,true,now),530);assert.equal(visibleClubAmount(580,'EUR',{...p,memberDisplayAllowed:false},true,now),null)});
test('invalid, expired, mismatched, reference or unverified quotes stay hidden',()=>{for(const patch of [{amount:580},{amount:0},{amount:NaN},{currency:'USD'},{sameConditions:false},{bookable:false},{supplierVerified:false},{validUntil:1000},{validUntil:NaN}])assert.equal(visibleClubAmount(580,'EUR',{...q,...patch},true,now),null);assert.equal(visibleClubAmount(null,'EUR',q,true,now),null);assert.equal(visibleClubAmount(580,'EUR',null,true,now),null)});
test('fixture is restricted to its own Vercel preview branch and honours disable switch',()=>{const base={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'preview-club-ux-20261225'};assert.equal(clubUiFixtureEnabled(base),true);for(const patch of [{VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},{HOTEL_ENGINE_PREVIEW_DISABLED:'true'}])assert.equal(clubUiFixtureEnabled({...base,...patch}),false)});

const {clubTargetAmount}=require('../lib/travel/clubPriceDisplay.ts');
test('Club target is 90 percent of unchanged retail price in currency precision',()=>{assert.equal(clubTargetAmount(580,'EUR'),522);assert.equal(clubTargetAmount(420,'EUR'),378);assert.equal(clubTargetAmount(690,'EUR'),621);assert.equal(clubTargetAmount(999,'JPY'),899);assert.equal(clubTargetAmount(NaN,'EUR'),null);assert.equal(clubTargetAmount(0,'EUR'),null);});


const {publicClubTarget}=require('../lib/travel/clubPriceDisplay.ts');
test('public Club target uses actual retail and unchanged property fees',()=>{const q={retail:500,fees:20,floor:430,commission:70,currency:'EUR'};assert.equal(publicClubTarget(q),468);assert.equal(publicClubTarget({...q,floor:450}),null);assert.equal(publicClubTarget({...q,commission:51.99}),null);for(const bad of [{floor:0},{fees:NaN},{fees:-5},{commission:NaN},{commission:0},{commission:600},{retail:0}])assert.equal(publicClubTarget({...q,...bad}),null);assert.equal(publicClubTarget({retail:999,fees:0,floor:850,commission:150,currency:'JPY'}),899);});

test('real API response normalization preserves displayed retail and emits only permitted Club estimate',async()=>{
 const {rates}=require('../lib/travel/hotelEngineSupplier.ts');
 const oldFetch=global.fetch,oldKey=process.env.NUITEE_API_KEY,oldRef=process.env.VERCEL_GIT_COMMIT_REF;
 try{
  process.env.NUITEE_API_KEY='offline-fixture';process.env.VERCEL_GIT_COMMIT_REF='preview-club-ux-20261225';
  const amount=n=>({amount:n,currency:'EUR'});
  const offer=(id,retail,floor,commission,fees=[])=>({offerId:id,offerRetailRate:amount(retail),suggestedSellingPrice:amount(floor),paymentTypes:['NUITEE_PAY'],rates:[{name:'Double',boardType:'RO',commission:[amount(commission)],retailRate:{taxesAndFees:fees},cancellationPolicies:{refundableTag:'RFN'}}]});
  global.fetch=async(url,opts)=>{assert.equal(new URL(url).pathname,'/v3.0/hotels/rates');assert.equal(opts.method,'POST');return new Response(JSON.stringify({data:[{hotelId:'lpabc',roomTypes:[offer('ok',500,400,80),offer('floor',500,480,80),offer('reference',500,520,80),offer('fees',500,400,80,[{...amount(20),included:false}]),offer('margin',500,400,20)]}]}),{status:200});};
  const stay={checkin:'2027-01-04',checkout:'2027-01-06',rooms:[{adults:2,children:[]}],locale:'fr',currency:'EUR'};
  const result=await rates(stay,['lpabc'],'FR',true);const by=Object.fromEntries(result.get('lpabc').map(o=>[o.id,o]));
  assert.equal(by.ok.amount,500);assert.equal(by.ok.clubTarget,450);assert.equal(by.floor.clubTarget,null);assert.equal(by.reference.referenceOnly,true);assert.equal(by.reference.clubTarget,null);assert.equal(by.fees.clubTarget,468);assert.equal(by.margin.clubTarget,null);
  assert.equal('commission' in by.ok,false);assert.equal('floor' in by.ok,false);
 }finally{global.fetch=oldFetch;for(const [k,v] of [['NUITEE_API_KEY',oldKey],['VERCEL_GIT_COMMIT_REF',oldRef]]){if(v===undefined)delete process.env[k];else process.env[k]=v;}}
});

const {internalClubPreviewTarget}=require('../lib/travel/clubPriceDisplay.ts');
test('actual-price internal design simulation never activates for production, other branches, or normal search',()=>{
 const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'preview-club-ux-20261225'};
 assert.equal(internalClubPreviewTarget(env,true,500,'EUR'),450);
 assert.equal(internalClubPreviewTarget(env,false,500,'EUR'),null);
 for(const patch of [{VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},{HOTEL_ENGINE_PREVIEW_DISABLED:'true'}])assert.equal(internalClubPreviewTarget({...env,...patch},true,500,'EUR'),null);
 assert.equal(internalClubPreviewTarget(env,true,null,'EUR'),null);
});

const {makeClubStay,resolveClubStay,canResumeClubStay,REVIEW_TTL,ITINERARY_TTL}=require('../lib/travel/clubStayResume.ts');
const origin='https://preview.vercel.app',stay='/travel/checkout?stay=12345678-1234-1234-1234-123456789abc';
const hotel='/travel/hotel/lp123?checkin=2027-02-12&checkout=2027-02-15&occupancies=%5B%7B%22adults%22%3A2%7D%5D&currency=EUR&clubPreview=1&offerId=secret&email=private';
const resumeNow=Date.parse('2027-01-01T12:00:00Z');
test('valid selection resumes same checkout while its offer is fresh',()=>{
 const r={created:resumeNow,back:hotel};const item=makeClubStay(stay,origin,r,resumeNow);
 assert.equal(resolveClubStay(item,r,origin,'fr',resumeNow+1000),stay);
});
test('expired offer returns to same hotel and itinerary, without offer id or private details',()=>{
 const r={created:resumeNow,back:hotel};const item=makeClubStay(stay,origin,r,resumeNow);
 const result=resolveClubStay(item,null,origin,'fr',resumeNow+REVIEW_TTL+1);const u=new URL(result,origin);
 assert.equal(u.pathname,'/travel/hotel/lp123');assert.equal(u.searchParams.get('checkin'),'2027-02-12');assert.equal(u.searchParams.get('checkout'),'2027-02-15');assert.equal(u.searchParams.get('currency'),'EUR');assert.equal(u.searchParams.get('clubPreview'),'1');assert.equal(u.searchParams.has('offerId'),false);assert.equal(u.searchParams.has('email'),false);
 assert.equal(resolveClubStay(item,r,origin,'fr',resumeNow+ITINERARY_TTL),null);
});
test('return cannot use external, unrelated, malformed or expired paths',()=>{
 for(const path of ['https://evil.example/travel/search','//evil.example/travel/search','/travel/checkout?stay=invalid','/travel/search?redirect=https://evil.example','/club/dashboard'])assert.equal(makeClubStay(path,origin,null,resumeNow),null);
 assert.equal(resolveClubStay({path:stay,until:resumeNow+1000},null,origin,'fr',resumeNow),null);
});
test('automatic return requires an active and currently valid membership',()=>{
 const member={status:'active',startsAt:new Date(resumeNow-1000).toISOString(),endsAt:new Date(resumeNow+1000).toISOString()};
 assert.equal(canResumeClubStay(member,resumeNow),true);
 for(const patch of [{status:'free'},{status:'refunded'},{startsAt:new Date(resumeNow+1).toISOString()},{endsAt:new Date(resumeNow).toISOString()},{endsAt:null}])assert.equal(canResumeClubStay({...member,...patch},resumeNow),false);
});
