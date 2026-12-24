import 'server-only';

const PROBE_URL='https://api.liteapi.travel/v3.0/data/hotels?countryCode=IT&cityName=Rome&limit=1';
export type NuiteeProbeStatus='connected'|'disabled'|'invalid_key'|'rate_limited'|'supplier_unavailable'|'invalid_response';

export function nuiteeSandboxKey(env:NodeJS.ProcessEnv=process.env){
 const key=env.CLUB_TEST_NUITEE_SANDBOX_KEY?.trim();
 // The API host is shared with production; ONLY documented sandbox credentials are accepted.
 if(env.VERCEL_ENV!=='preview'||env.CLUB_TEST_ENABLED!=='true'||env.CLUB_TEST_NUITEE_API_ENABLED!=='true'||!key||!/^sand_[A-Za-z0-9_-]+$/.test(key))return null;
 return key;
}

export function nuiteeProductionKey(env:NodeJS.ProcessEnv=process.env){
 if(env.VERCEL_ENV!=='production'||env.CLUB_PROD_ENABLED!=='true'||env.CLUB_PROD_NUITEE_API_ENABLED!=='true')return null;
 // Reuse the existing Bosphoras Travel server credential only with explicit production opt-in.
 // A configured but invalid dedicated Club credential fails closed rather than falling back.
 const dedicated=env.CLUB_PROD_NUITEE_API_KEY;
 const key=(dedicated!==undefined?dedicated:env.CLUB_PROD_NUITEE_REUSE_TRAVEL_KEY==='true'?env.NUITEE_API_KEY:undefined)?.trim();
 if(!key||!/^prod_[A-Za-z0-9_-]+$/.test(key))return null;
 return key;
}
export function nuiteeCatalogueKey(env:NodeJS.ProcessEnv=process.env){
 return env.VERCEL_ENV==='production'?nuiteeProductionKey(env):nuiteeSandboxKey(env);
}
export async function probeNuiteeCatalogue(key:string|null,request:typeof fetch=fetch):Promise<{status:NuiteeProbeStatus;hotelResult?:boolean}>{
 if(!key)return {status:'disabled'};
 try{
  const response=await request(PROBE_URL,{method:'GET',headers:{'Accept':'application/json','X-API-Key':key},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(response.status===401||response.status===403)return {status:'invalid_key'};
  if(response.status===429)return {status:'rate_limited'};
  if(!response.ok)return {status:'supplier_unavailable'};
  const body=await response.json();
  if(!body||!Array.isArray(body.data)||body.error||body.data.length>1)return {status:'invalid_response'};
  if(body.data.length===1&&(typeof body.data[0]?.id!=='string'||!body.data[0].id||typeof body.data[0]?.name!=='string'||!body.data[0].name))return {status:'invalid_response'};
  // Never relay supplier response records, API keys or raw error bodies.
  return {status:'connected',hotelResult:body.data.length===1};
 }catch{return {status:'supplier_unavailable'};}
}

export const probeNuiteeSandbox=(env:NodeJS.ProcessEnv=process.env,request:typeof fetch=fetch)=>probeNuiteeCatalogue(nuiteeSandboxKey(env),request);
