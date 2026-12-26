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
