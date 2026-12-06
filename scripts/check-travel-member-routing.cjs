const assert = require('node:assert/strict');
const {test} = require('node:test');
const {execFileSync}=require('node:child_process');
const {resolveNuiteeOrigin,NUITEE_LEGACY_ORIGIN,NUITEE_CUSTOM_ORIGIN,getNuiteeWhiteLabelSearchHref,getNuiteeMemberHref}=require('../lib/travel/nuiteeWhiteLabel');
const locales=['fr','en','tr','de','es','it','pt','ru','ar','zh'];
test('custom booking origin is exact and explicitly verified',()=>{
 assert.equal(resolveNuiteeOrigin(),NUITEE_LEGACY_ORIGIN);
 assert.equal(resolveNuiteeOrigin(NUITEE_CUSTOM_ORIGIN,'false'),NUITEE_LEGACY_ORIGIN);
 assert.equal(resolveNuiteeOrigin(NUITEE_CUSTOM_ORIGIN,'true'),NUITEE_CUSTOM_ORIGIN);
 for(const bad of ['http://booking.bosphoras.com','https://booking.bosphoras.com.evil.invalid','https://evil.invalid','https://booking.bosphoras.com/login','https://booking.bosphoras.com/?x=1','https://booking.bosphoras.com/#a','https://user@booking.bosphoras.com','https://booking.bosphoras.com:444']) assert.equal(resolveNuiteeOrigin(bad,'true'),NUITEE_LEGACY_ORIGIN,bad);
});
test('all ten languages retain currency and attribution on general search',()=>{
 for(const locale of locales){
  const u=new URL(getNuiteeWhiteLabelSearchHref(locale));
  assert.equal(u.searchParams.get('language'),locale);
  assert.equal(u.searchParams.get('currency'),'EUR');
  assert.equal(u.searchParams.get('clientReference'),'bosphoras_worldwide');
 }
});
test('member links reject unrelated host, credentials and insecure scheme; fallback is supplier home',()=>{
 const previous=process.env.NEXT_PUBLIC_NUITEE_LOGIN_URL;
 try{
  for(const bad of ['https://evil.invalid/signin','https://bosphoras.nuitee.link.evil.invalid/login','https://user@bosphoras.nuitee.link/login','http://bosphoras.nuitee.link/login','https://bosphoras.nuitee.link:444/login']){
   process.env.NEXT_PUBLIC_NUITEE_LOGIN_URL=bad;
   assert.equal(getNuiteeMemberHref('fr','login'),null);
  }
  delete process.env.NEXT_PUBLIC_NUITEE_LOGIN_URL;
  assert.equal(getNuiteeMemberHref('fr','login'),null);
  process.env.NEXT_PUBLIC_NUITEE_LOGIN_URL='https://bosphoras.nuitee.link/test-fixture?existing=1';
  const u=new URL(getNuiteeMemberHref('tr','login'));
  assert.equal(u.pathname,'/test-fixture');assert.equal(u.searchParams.get('language'),'tr');assert.equal(u.searchParams.get('existing'),'1');
 } finally{if(previous===undefined)delete process.env.NEXT_PUBLIC_NUITEE_LOGIN_URL;else process.env.NEXT_PUBLIC_NUITEE_LOGIN_URL=previous;}
});
test('production and preview booking origins retain verified hotel, listing, support and search context',()=>{
 const child=`
 const assert=require('node:assert/strict');
 const {getNuiteeMemberHref,getNuiteeWhiteLabelSearchHref,getNuiteeExperiencesHref}=require('./lib/travel/nuiteeWhiteLabel');
 const {getNuiteeHotelLinks,getNuiteeReservationStart,getNuiteeSearchConnection,getNuiteeProviders,isNuiteeBookingLive}=require('./lib/travel/nuiteeLaunch');
 const {getNuiteeSearchHandoff}=require('./lib/travel/nuiteeSearchHandoff');
 const now=Date.parse('2026-11-15T12:00:00Z');
 const expected=process.env.EXPECTED_NUITEE_ORIGIN;
 assert.equal(new URL(getNuiteeWhiteLabelSearchHref('zh')).origin,expected);
 assert.equal(new URL(getNuiteeMemberHref('fr')).origin,expected);
 const links=getNuiteeHotelLinks('istanbul:peninsula','fr',now);
 assert.ok(links.length);
 const u=new URL(links[0].url);assert.equal(u.origin,expected);assert.equal(u.pathname,'/hotels/lp6558f17c');assert.equal(u.searchParams.get('clientReference'),'bosphoras_istanbul_lp6558f17c');
 assert.equal(links[0].supportUrl,'https://www.bosphoras.com/voyages');
 assert.equal(new URL(links[0].termsUrl).origin,expected);
 const d=new URL(getNuiteeReservationStart('en',{destination:'istanbul'},now));
 assert.equal(d.origin,expected);assert.equal(d.searchParams.get('name'),'Istanbul');
 const p=getNuiteeSearchHandoff({destinationKey:'istanbul',checkin:'2026-11-20',checkout:'2026-11-24',locale:'de',rooms:[{adults:2,children:[3]}]},getNuiteeSearchConnection(now),getNuiteeProviders(now),now);
 assert.equal(p.status,'ready');const q=new URL(p.url);assert.equal(q.origin,expected);assert.equal(q.searchParams.get('language'),'de');assert.equal(q.searchParams.get('adults'),'2');assert.equal(q.searchParams.get('checkin'),'2026-11-20');
 // Explicitly approved continuous activation: keep both origins functional after the former cutoff.
 for(const day of ['2026-12-02','2027-12-02','2036-12-02']){
  const later=Date.parse(day+'T12:00:00Z');
  assert.equal(isNuiteeBookingLive(later),true);
  assert.ok(getNuiteeHotelLinks('istanbul:peninsula','fr',later).length);
  assert.equal(new URL(getNuiteeReservationStart('en',{destination:'istanbul'},later)).origin,expected);
  const result=getNuiteeSearchHandoff({destinationKey:'istanbul',checkin:day,checkout:day.slice(0,8)+'04',locale:'fr',rooms:[{adults:2,children:[]}]},getNuiteeSearchConnection(later),getNuiteeProviders(later),later);
  assert.equal(result.status,'ready');
 }
 process.env.NUITEE_BOOKING_DISABLED='true';
 assert.equal(isNuiteeBookingLive(now),false);
 assert.equal(getNuiteeHotelLinks('istanbul:peninsula','fr',now).length,0);
 assert.equal(getNuiteeSearchConnection(now),null);
 `;
 // Isolate the explicit production configurations from the surrounding Vercel
 // preview build, and exercise the actual preview configuration separately.
 const cases=[
  {environment:'production',verified:'false',configured:NUITEE_CUSTOM_ORIGIN,expected:NUITEE_LEGACY_ORIGIN},
  {environment:'production',verified:'true',configured:NUITEE_CUSTOM_ORIGIN,expected:NUITEE_CUSTOM_ORIGIN},
  {environment:'preview',verified:'',configured:'',expected:NUITEE_CUSTOM_ORIGIN},
 ];
 for(const {environment,verified,configured,expected} of cases){
  execFileSync(process.execPath,['-r','./scripts/register-ts.cjs','-e',child],{stdio:'pipe',env:{...process.env,NEXT_PUBLIC_VERCEL_ENV:environment,NUITEE_BOOKING_DISABLED:'false',EXPECTED_NUITEE_ORIGIN:expected,NEXT_PUBLIC_NUITEE_WHITE_LABEL_ORIGIN:configured,NEXT_PUBLIC_NUITEE_CUSTOM_DOMAIN_VERIFIED:verified,NEXT_PUBLIC_NUITEE_ACCOUNT_URL:''}});
 }
});

