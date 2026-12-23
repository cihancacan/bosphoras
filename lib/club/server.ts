import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { createHmac } from 'node:crypto';

export function clubConfig(){
 const url=process.env.CLUB_TEST_SUPABASE_URL?.trim();
 const publishableKey=process.env.CLUB_TEST_SUPABASE_PUBLISHABLE_KEY?.trim();
 const secret=process.env.CLUB_TEST_SUPABASE_SECRET?.trim();
 const hmac=process.env.CLUB_TEST_CODE_SECRET?.trim();
 const allowedIds=(process.env.CLUB_TEST_SHARED_USER_IDS||'').split(',').map(s=>s.trim().toLowerCase()).filter(s=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s));
 let shared=false;
 // Explicit preview only, no fallback to any existing production credentials.
 if(process.env.VERCEL_ENV!=='preview'||process.env.CLUB_TEST_ENABLED!=='true'||!url||!publishableKey||!secret||!hmac||hmac.length<32) return null;
 try{
  const u=new URL(url);
  if(u.protocol!=='https:'||!/^([a-z0-9]+)\.supabase\.co$/.test(u.hostname)||u.hostname==='cindvmntjtzxesqkxrfp.supabase.co'||u.hostname==='uusonasaqmvocpyqxaej.supabase.co'||u.pathname!=='/'||u.search||u.hash||u.username||u.password||u.port) return null;
  shared=u.hostname==='udbzytlmcnljlegmolcx.supabase.co';
  if(shared&&(process.env.CLUB_TEST_SHARED_PROPERTY_DESK!=='true'||allowedIds.length===0))return null;
  if(!publishableKey.startsWith('sb_publishable_')||!secret.startsWith('sb_secret_')) return null;
 }catch{return null;}
 return {url,publishableKey,secret,hmac,shared,allowedIds};
}
export function clubPublicConfig(){
 const c=clubConfig();
 return c?{url:c.url,publishableKey:c.publishableKey,signupAllowed:!c.shared}:null;
}
export async function clubContext(request:Request){
 const c=clubConfig();
 if(!c) return {error:'disabled' as const};
 const token=request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
 if(!token||token.length>8192) return {error:'unauthorized' as const};
 const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
 const auth=createClient(c.url,c.publishableKey,options);
 const {data,error}=await auth.auth.getUser(token);
 if(error||!data.user||!data.user.email_confirmed_at||data.user.is_anonymous) return {error:'unauthorized' as const};
 if(c.shared&&!c.allowedIds.includes(data.user.id.toLowerCase()))return {error:'unauthorized' as const};
 const db=createClient(c.url,c.secret,options);
 const user=data.user;
 const profile=await db.from('club_profiles').upsert({user_id:user.id},{onConflict:'user_id',ignoreDuplicates:true});
 if(profile.error) return {error:'unavailable' as const};
 return {db,user,hmac:c.hmac};
}
export function clubCodeHash(code:string,secret:string){
 return createHmac('sha256',secret).update(code).digest('hex');
}
