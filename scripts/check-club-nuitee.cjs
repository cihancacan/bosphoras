const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const source=fs.readFileSync('lib/club/nuiteeSandbox.ts','utf8').replace("import 'server-only';",'');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const mod={exports:{}};new Function('module','exports',compiled)(mod,mod.exports);
const {nuiteeSandboxKey,probeNuiteeSandbox,nuiteeProductionKey,nuiteeCatalogueKey}=mod.exports;
const config={VERCEL_ENV:'preview',CLUB_TEST_ENABLED:'true',CLUB_TEST_NUITEE_API_ENABLED:'true',CLUB_TEST_NUITEE_SANDBOX_KEY:'sand_unit_test_not_a_key'};
(async()=>{
 const prod={VERCEL_ENV:'production',CLUB_PROD_ENABLED:'true',CLUB_PROD_NUITEE_API_ENABLED:'true',CLUB_PROD_NUITEE_REUSE_TRAVEL_KEY:'true',NUITEE_API_KEY:'prod_mock_travel_key'};
 assert.equal(nuiteeProductionKey(prod),prod.NUITEE_API_KEY);
 assert.equal(nuiteeCatalogueKey(prod),prod.NUITEE_API_KEY);
 for(const override of [{CLUB_PROD_NUITEE_REUSE_TRAVEL_KEY:'false'},{VERCEL_ENV:'preview'},{CLUB_PROD_ENABLED:'false'},{CLUB_PROD_NUITEE_API_ENABLED:'false'},{NUITEE_API_KEY:'sand_mock'},{NUITEE_API_KEY:''},{CLUB_PROD_NUITEE_API_KEY:'sand_invalid'},{CLUB_PROD_NUITEE_API_KEY:''}])assert.equal(nuiteeProductionKey({...prod,...override}),null);
 assert.equal(nuiteeProductionKey({...prod,CLUB_PROD_NUITEE_API_KEY:'prod_mock_dedicated'}),'prod_mock_dedicated');
 assert.equal(nuiteeCatalogueKey({...prod,VERCEL_ENV:'preview'}),null);
 let calls=0;
 const success=async(url,options)=>{calls++;assert.equal(url,'https://api.liteapi.travel/v3.0/data/hotels?countryCode=IT&cityName=Rome&limit=1');assert.equal(options.method,'GET');assert.equal(options.headers['X-API-Key'],config.CLUB_TEST_NUITEE_SANDBOX_KEY);assert.equal(options.redirect,'error');assert.equal(options.cache,'no-store');return {ok:true,status:200,json:async()=>({data:[{id:'demo',name:'Unit test',secret:'never returned'}]})};};
 for(const override of [{VERCEL_ENV:'production'},{CLUB_TEST_ENABLED:'false'},{CLUB_TEST_NUITEE_API_ENABLED:'false'},{CLUB_TEST_NUITEE_SANDBOX_KEY:'prod_fake'},{CLUB_TEST_NUITEE_SANDBOX_KEY:''}]){
  assert.equal(nuiteeSandboxKey({...config,...override}),null);
  assert.deepEqual(await probeNuiteeSandbox({...config,...override},success),{status:'disabled'});
 }
 assert.equal(calls,0);
 assert.deepEqual(await probeNuiteeSandbox(config,success),{status:'connected',hotelResult:true});assert.equal(calls,1);
 for(const [status,expected] of [[401,'invalid_key'],[403,'invalid_key'],[429,'rate_limited'],[500,'supplier_unavailable']])assert.deepEqual(await probeNuiteeSandbox(config,async()=>({ok:false,status})),{status:expected});
 assert.deepEqual(await probeNuiteeSandbox(config,async()=>({ok:true,status:200,json:async()=>({data:[]})})),{status:'connected',hotelResult:false});
 for(const data of [null,{error:'denied',data:[]},{data:[{}]},{data:[{id:'a',name:'x'},{id:'b',name:'x'}]}])assert.deepEqual(await probeNuiteeSandbox(config,async()=>({ok:true,status:200,json:async()=>data})),{status:'invalid_response'});
 assert.deepEqual(await probeNuiteeSandbox(config,async()=>{throw Error('secret not returned')}),{status:'supplier_unavailable'});
 console.log('Nuitee catalogue: mocked read-only requests and production credential isolation passed');
})().catch(err=>{console.error(err);process.exitCode=1;});
