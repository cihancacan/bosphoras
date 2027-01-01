import 'server-only';
import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import {sandboxAdapter,sandboxConnection} from './sandboxAdapter';
import {createHmac} from 'node:crypto';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ids=(name:string)=>(process.env[name]||'').split(',').map(s=>s.trim().toLowerCase()).filter(s=>uuid.test(s));
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
export type ClubMode='preview'|'production';
export function clubConfig(){
 const mode:ClubMode|null=process.env.VERCEL_ENV==='production'?'production':process.env.VERCEL_ENV==='preview'?'preview':null;
 if(!mode)return null;
 const prefix=mode==='production'?'CLUB_PROD_':'CLUB_TEST_';
 const url=process.env[prefix+'SUPABASE_URL']?.trim();
 const publishableKey=process.env[prefix+'SUPABASE_PUBLISHABLE_KEY']?.trim();
 const secret=process.env[prefix+'SUPABASE_SECRET']?.trim();
 const hmac=process.env[prefix+'CODE_SECRET']?.trim();
 const allowedIds=ids('CLUB_TEST_SHARED_USER_IDS');
 const adminIds=ids(prefix+'ADMIN_USER_IDS');
 if(process.env[prefix+'ENABLED']!=='true'||!url||!publishableKey||!hmac||hmac.length<32)return null;
 let shared=false;
 try{
  const u=new URL(url);
  if(u.protocol!=='https:'||!/^([a-z0-9]+)\.supabase\.co$/.test(u.hostname)||['cindvmntjtzxesqkxrfp.supabase.co','uusonasaqmvocpyqxaej.supabase.co'].includes(u.hostname)||u.pathname!=='/'||u.search||u.hash||u.username||u.password||u.port)return null;
  shared=u.hostname==='udbzytlmcnljlegmolcx.supabase.co';
  if(mode==='production'&&(!shared||process.env.CLUB_PROD_SHARED_PROPERTY_DESK!=='true'||!adminIds.length))return null;
  if(mode==='preview'&&shared&&(process.env.CLUB_TEST_SHARED_PROPERTY_DESK!=='true'||process.env.VERCEL_GIT_COMMIT_REF!=='preview-club-ux-20261225'||!allowedIds.length))return null;
  if(!publishableKey.startsWith('sb_publishable_'))return null;
 }catch{return null;}
 // Shared previews MUST use the private database role, never a service-role secret.
 const sandbox=mode==='preview'&&shared?sandboxConnection(process.env.CLUB_TEST_SANDBOX_DATABASE_URL):null;
 if(mode==='preview'&&shared){if(!sandbox||secret)return null;}
 else if(!secret?.startsWith('sb_secret_'))return null;
 return {mode,url,publishableKey,secret:secret??'',hmac,shared,allowedIds,adminIds,sandbox};
}
// This release does not yet implement a supplier-backed discount or tax calculation.
const productionCommerceImplemented=false;
type Config=NonNullable<ReturnType<typeof clubConfig>>;
// The preview uses the same narrow database vocabulary as the existing routes.
// The adapter is not a general Supabase client: unsupported operations fail closed.
let sandboxPool:any;
export function clubDatabase(c:Config):SupabaseClient{
 if(c.mode==='preview'&&c.shared){
  if(!c.sandbox)throw new Error('sandbox_database_unavailable');
  if(!sandboxPool){
   const {Pool}=require('pg');
   sandboxPool=new Pool({...c.sandbox,ssl:{rejectUnauthorized:true},max:2,connectionTimeoutMillis:5000,idleTimeoutMillis:10000,query_timeout:8000});
   sandboxPool.on('error',()=>{});
  }
  return sandboxAdapter((sql,params)=>sandboxPool.query(sql,params)) as unknown as SupabaseClient;
 }
 return createClient(c.url,c.secret,opts);
}
export async function clubRuntime(c:Config,db=clubDatabase(c)){
 // Independent previews need no shared-database launch gate. Shared Property Desk always does.
 if(!c.shared)return c.mode==='preview'?{signupOpen:true,salesOpen:true}:null;
 const {data,error}=await db.from('club_runtime_gate').select('mode,registration_open,supplier_benefit_verified,tax_ready,sales_open').eq('id',1).single();
 if(error||!data||data.mode!==c.mode)return null;
 if(c.mode==='preview')return {signupOpen:false,salesOpen:data.sales_open===true};
 return {signupOpen:data.registration_open===true,salesOpen:productionCommerceImplemented&&data.registration_open===true&&data.supplier_benefit_verified===true&&data.tax_ready===true&&data.sales_open===true};
}
export async function clubPublicConfig(){
 const c=clubConfig();if(!c)return null;
 const runtime=await clubRuntime(c);if(!runtime)return null;
 return {url:c.url,publishableKey:c.publishableKey,signupAllowed:runtime.signupOpen,mode:c.mode,salesOpen:runtime.salesOpen};
}
export async function clubContext(request:Request){
 const c=clubConfig();if(!c)return {error:'disabled' as const};
 const token=request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
 if(!token||token.length>8192)return {error:'unauthorized' as const};
 const auth=createClient(c.url,c.publishableKey,opts);
 const {data,error}=await auth.auth.getUser(token);
 if(error||!data.user||!data.user.email_confirmed_at||data.user.is_anonymous)return {error:'unauthorized' as const};
 const user=data.user;const id=user.id.toLowerCase();
 if(c.mode==='preview'&&c.shared&&!c.allowedIds.includes(data.user.id.toLowerCase()))return {error:'unauthorized' as const};
 const db=clubDatabase(c);
 const runtime=await clubRuntime(c,db);if(!runtime)return {error:'disabled' as const};
 if(c.mode==='preview'){
  const p=await db.from('club_profiles').upsert({user_id:user.id},{onConflict:'user_id',ignoreDuplicates:true});
  if(p.error)return {error:'unavailable' as const};
 }else{
  // Public Club members are provisioned only by the dedicated auth trigger branch.
  let p=await db.from('club_profiles').select('account_origin').eq('user_id',user.id).maybeSingle();
  if(p.error)return {error:'unavailable' as const};
  if(!p.data&&c.adminIds.includes(id)){
   // Only an existing, active Property Desk administrator can be enrolled as Club admin.
   const portal=await db.from('profiles').select('role,status').eq('user_id',user.id).maybeSingle();
   if(portal.error||portal.data?.role!=='admin'||portal.data?.status!=='active')return {error:'unauthorized' as const};
   const inserted=await db.from('club_profiles').upsert({user_id:user.id,account_origin:'production'},{onConflict:'user_id',ignoreDuplicates:true});
   if(inserted.error)return {error:'unavailable' as const};
   p=await db.from('club_profiles').select('account_origin').eq('user_id',user.id).maybeSingle();
  }
  if(p.error||p.data?.account_origin!=='production')return {error:'unauthorized' as const};
 }
 let isAdmin=c.adminIds.includes(id);
 if(isAdmin&&c.mode==='production'){
  const p=await db.from('profiles').select('role,status').eq('user_id',user.id).maybeSingle();
  isAdmin=!p.error&&p.data?.role==='admin'&&p.data.status==='active';
 }
 return {db,user,hmac:c.hmac,mode:c.mode,isAdmin,salesOpen:runtime.salesOpen};
}
export function clubCodeHash(code:string,secret:string){return createHmac('sha256',secret).update(code).digest('hex');}
