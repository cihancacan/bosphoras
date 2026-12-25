const {test}=require('node:test');
const assert=require('node:assert/strict');
const {visibleClubAmount,clubUiFixtureEnabled}=require('../lib/travel/clubPriceDisplay.ts');
const now=1000;
const q={amount:530,currency:'EUR',sameConditions:true,bookable:true,supplierVerified:true,publicDisplayAllowed:true,memberDisplayAllowed:true,validUntil:2000};
test('eligible public quote displays exact amount without calculation',()=>assert.equal(visibleClubAmount(580,'EUR',q,false,now),530));
test('private quotes require a verified member',()=>{const p={...q,publicDisplayAllowed:false};assert.equal(visibleClubAmount(580,'EUR',p,false,now),null);assert.equal(visibleClubAmount(580,'EUR',p,true,now),530);assert.equal(visibleClubAmount(580,'EUR',{...p,memberDisplayAllowed:false},true,now),null)});
test('invalid, expired, mismatched, reference or unverified quotes stay hidden',()=>{for(const patch of [{amount:580},{amount:0},{amount:NaN},{currency:'USD'},{sameConditions:false},{bookable:false},{supplierVerified:false},{validUntil:1000},{validUntil:NaN}])assert.equal(visibleClubAmount(580,'EUR',{...q,...patch},true,now),null);assert.equal(visibleClubAmount(null,'EUR',q,true,now),null);assert.equal(visibleClubAmount(580,'EUR',null,true,now),null)});
test('fixture is restricted to its own Vercel preview branch and honours disable switch',()=>{const base={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'preview-club-ux-20261225'};assert.equal(clubUiFixtureEnabled(base),true);for(const patch of [{VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},{HOTEL_ENGINE_PREVIEW_DISABLED:'true'}])assert.equal(clubUiFixtureEnabled({...base,...patch}),false)});
