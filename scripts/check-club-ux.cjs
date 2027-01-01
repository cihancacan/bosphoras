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

// Private shared-project adapter: only parameterized Club sandbox statements.
const {sandboxAdapter,sandboxConnection,sandboxTls}=require('../lib/club/sandboxAdapter.ts');
test('shared preview accepts only the narrow role in the Bosphoras project',()=>{
 const good='postgresql://club_sandbox_login.udbzytlmcnljlegmolcx:DUmmyForTests@aws-0-eu-central-1.pooler.supabase.com:6543/postgres';
 assert.equal(sandboxConnection(good)?.user,'club_sandbox_login.udbzytlmcnljlegmolcx');
 for(const s of [good.replace('club_sandbox_login','postgres'),good.replace('udbzytlmcnljlegmolcx','otherproject'),good.replace('6543','5432'),good+'?sslmode=disable',good.replace('supabase.com','example.com'),good.replace('postgresql:','http:'),good.replace(':DUmmyForTests','')])assert.equal(sandboxConnection(s),null);
});
test('shared preview adapter never interpolates values or accepts live table names',async()=>{
 const calls=[];const db=sandboxAdapter(async(sql,params)=>{calls.push({sql,params});return {rows:[{status:'active'}]};});
 const suspicious="' OR 1=1 --";
 const result=await db.from('club_memberships').select('status').eq('user_id',suspicious).eq('status','active').order('ends_at',{ascending:false}).limit(1).maybeSingle();
 assert.equal(result.data.status,'active');
 assert.equal(calls[0].sql,'select "status" from club_sandbox."club_memberships" where "user_id" = $1 and "status" = $2 order by "ends_at" desc limit 1');
 assert.deepEqual(calls[0].params,[suspicious,'active']);
 for(const name of ['profiles','public.club_memberships','constructor','__proto__'])assert.throws(()=>db.from(name));
 assert.throws(()=>db.from('club_profiles').select('account_origin'));
 assert.throws(()=>db.from('club_profiles').select('user_id').order('id;delete'));
 assert.equal((await db.rpc('club_begin_checkout_v2',{})).error.message,'sandbox_database_unavailable');
 assert.equal(calls.length,1);
});
test('private shared preview uses named arguments and rejects unexpected fields',async()=>{
 const calls=[];const db=sandboxAdapter(async(sql,params)=>{calls.push({sql,params});return {rows:[{data:'ok'}]};});
 const args={p_order:'test',p_kind:'paid',p_amount:8900,p_currency:'eur',p_session:'cs_test_example',p_intent:'pi_test_example',p_refunded:0};
 assert.equal((await db.rpc('club_payment_event',args)).data,'ok');
 assert.equal(calls[0].sql,'select club_sandbox."club_payment_event"($1::uuid,$2::text,$3::integer,$4::text,$5::text,$6::text,$7::integer) as data');
 assert.deepEqual(calls[0].params,Object.values(args));
 assert.ok((await db.rpc('club_payment_event',{...args,p_extra:true})).error);
 assert.ok((await db.from('club_profiles').upsert({user_id:'example',account_origin:'production'},{onConflict:'user_id',ignoreDuplicates:true})).error);
 assert.equal(calls.length,1);
});
test('private shared preview preserves closed gate, no-row and failed-query semantics',async()=>{
 const closed=sandboxAdapter(async()=>({rows:[{mode:'preview',sales_open:false}]}));
 assert.equal((await closed.from('club_runtime_gate').select('mode,sales_open').eq('id',1).single()).data.sales_open,false);
 const empty=sandboxAdapter(async()=>({rows:[]}));
 assert.equal((await empty.from('club_memberships').select('status').maybeSingle()).data,null);
 assert.ok((await empty.from('club_profiles').select('member_number').single()).error);
 const down=sandboxAdapter(async()=>{throw new Error('secret detail');});
 assert.deepEqual((await down.from('club_runtime_gate').select('sales_open').single()).error,{message:'sandbox_database_unavailable'});
});


// Read-only integration probes, on this shared Preview branch only.
// The dormant sales gate and all production state remain unchanged. Never log
// connection configuration, Stripe responses, or raw provider errors.
const sharedPreviewProbe = process.env.VERCEL_ENV==='preview'
 && process.env.VERCEL_GIT_COMMIT_REF==='preview-club-ux-20261225'
 && process.env.CLUB_TEST_SHARED_PROPERTY_DESK==='true';
test('deployed shared Club preview reaches Supabase via scoped TLS login',{skip:!sharedPreviewProbe},async()=>{
 const connection=sandboxConnection(process.env.CLUB_TEST_SANDBOX_DATABASE_URL);
 if(!connection)throw new Error('club_probe_database_configuration_missing');
 const {Pool}=require('pg');
 const pool=new Pool({...connection,ssl:sandboxTls(),max:1,connectionTimeoutMillis:7000,idleTimeoutMillis:1000,query_timeout:8000});
 pool.on('error',()=>{});
 try{
  const identity=await pool.query('select current_user as role');
  if(identity.rows[0]?.role!=='club_sandbox_login')throw new Error('club_probe_unexpected_role');
  const db=sandboxAdapter((sql,params)=>pool.query(sql,params));
  const result=await db.from('club_runtime_gate').select('mode,sales_open').eq('id',1).single();
  if(result.error||result.data?.mode!=='preview')throw new Error('club_probe_gate_unavailable');
  if(process.env.CLUB_TEST_ENABLED!=='true'&&result.data.sales_open!==false)throw new Error('club_probe_unexpected_open_gate');
 }catch(error){
  const code=typeof error?.code==='string'&&/^[A-Z0-9_]{1,32}$/.test(error.code)?error.code:'unavailable';
  throw new Error('club_probe_database_'+code);
 }finally{await pool.end().catch(()=>{});}
});
test('deployed shared Club preview can read Stripe Sandbox Checkout sessions',{skip:!sharedPreviewProbe},async()=>{
 const key=process.env.CLUB_TEST_STRIPE_SECRET_KEY?.trim();
 if(!key?.startsWith('rk_test_'))throw new Error('club_probe_stripe_restricted_test_key_missing');
 try{
  const Stripe=require('stripe');
  const stripe=new Stripe(key,{maxNetworkRetries:0,timeout:8000});
  const result=await stripe.checkout.sessions.list({limit:1});
  if(!Array.isArray(result.data)||result.data.some(s=>s.livemode!==false))throw new Error('club_probe_stripe_wrong_mode');
 }catch(error){
  const status=Number.isInteger(error?.statusCode)?error.statusCode:'unavailable';
  throw new Error('club_probe_stripe_'+status);
 }
});


test('shared Club TLS uses only the official Supabase trust root and full verification',()=>{
 const {X509Certificate}=require('node:crypto');
 const tls=sandboxTls();const ca=new X509Certificate(tls.ca);
 assert.equal(tls.rejectUnauthorized,true);
 assert.equal(ca.ca,true);
 assert.match(ca.subject,/CN=Supabase Root 2021 CA/);
 assert.equal(ca.fingerprint256.replace(/:/g,'').toLowerCase(),'807025ad50d4ed219d2c9c7d299c004f824eb00cf7f65afef607d07b72e6cafa');
});
