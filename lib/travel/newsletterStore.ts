import {createClient} from '@supabase/supabase-js';
type Env=Record<string,string|undefined>;
export type NewsletterReservation={email:string;locale:string;version:string;confirmationHash:string;unsubscribeHash:string;bucket:string};
export interface NewsletterStore {
 reserve(input:NewsletterReservation):Promise<boolean>;
 confirm(digest:string,now:string,scope?:string):Promise<boolean>;
 unsubscribe(digest:string,now:string,scope?:string):Promise<boolean>;
}
let pool:any;
let poolUrl:string|undefined;
/** The dedicated login has grants on newsletter tables only; never use a general project key for this setup. */
export function getNewsletterStore(env:Env):NewsletterStore|null {
 const connection=env.TRAVEL_NEWSLETTER_DATABASE_URL;
 if(connection){
  const u=new URL(connection);
  if(u.protocol!=='postgresql:'||u.hostname!=='aws-1-eu-west-3.pooler.supabase.com'||u.port!=='6543'||
    decodeURIComponent(u.username)!=='travel_newsletter_backend.udbzytlmcnljlegmolcx'||u.pathname!=='/postgres'||u.search||u.hash)
   throw new Error('Unexpected newsletter database configuration');
  if(!env.TRAVEL_NEWSLETTER_DATABASE_CA)return null;
  if(!pool||poolUrl!==connection){
   const {Pool}=require('pg');
   pool=new Pool({connectionString:connection,ssl:{rejectUnauthorized:true,ca:Buffer.from(env.TRAVEL_NEWSLETTER_DATABASE_CA,'base64').toString('utf8')},
     max:1,idleTimeoutMillis:10000,connectionTimeoutMillis:10000,query_timeout:10000,allowExitOnIdle:true});
   pool.on('error',()=>{ /* Fail the next operation without logging connection credentials. */ });
   poolUrl=connection;
  }
  const query=(sql:string,values:unknown[])=>pool.query(sql,values);
  return {
   async reserve(p){const r=await query('select public.travel_newsletter_reserve($1,$2,$3,$4,$5,$6) as reserved',
    [p.email,p.locale,p.version,p.confirmationHash,p.unsubscribeHash,p.bucket]);return r.rows[0]?.reserved===true;},
   async confirm(digest,now,scope){const r=await query("update public.travel_newsletter_subscribers set status='confirmed',confirmed_at=$2,confirmation_hash=null,confirmation_expires_at=null where status='pending' and confirmation_hash=$1 and confirmation_expires_at>$2 and ($3::text is null or email=$3) returning status",[digest,now,scope??null]);return r.rowCount>0;},
   async unsubscribe(digest,now,scope){const r=await query("update public.travel_newsletter_subscribers set status='unsubscribed',unsubscribed_at=coalesce(unsubscribed_at,$2),confirmation_hash=null,confirmation_expires_at=null where unsubscribe_hash=$1 and ($3::text is null or email=$3) returning status",[digest,now,scope??null]);return r.rowCount>0;},
  };
 }
 // Compatibility for a future independently provisioned newsletter-only Supabase project.
 const url=env.TRAVEL_NEWSLETTER_SUPABASE_URL,key=env.TRAVEL_NEWSLETTER_SUPABASE_SECRET;
 if(!url||!key)return null;
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 return {
  async reserve(p){const r=await db.rpc('travel_newsletter_reserve',{p_email:p.email,p_locale:p.locale,p_version:p.version,p_hash:p.confirmationHash,p_unsub:p.unsubscribeHash,p_bucket:p.bucket});if(r.error)throw r.error;return r.data===true;},
  async confirm(digest,now,scope){let q=db.from('travel_newsletter_subscribers').update({status:'confirmed',confirmed_at:now,confirmation_hash:null,confirmation_expires_at:null}).eq('status','pending').eq('confirmation_hash',digest).gt('confirmation_expires_at',now);if(scope!==undefined)q=q.eq('email',scope);const r=await q.select('status');if(r.error)throw r.error;return !!r.data?.length;},
  async unsubscribe(digest,now,scope){let q=db.from('travel_newsletter_subscribers').update({status:'unsubscribed',unsubscribed_at:now,confirmation_hash:null,confirmation_expires_at:null}).eq('unsubscribe_hash',digest).neq('status','unsubscribed');if(scope!==undefined)q=q.eq('email',scope);const r=await q.select('status');if(r.error)throw r.error;if(r.data?.length)return true;let existing=db.from('travel_newsletter_subscribers').select('status').eq('unsubscribe_hash',digest).eq('status','unsubscribed');if(scope!==undefined)existing=existing.eq('email',scope);const check=await existing;if(check.error)throw check.error;return !!check.data?.length;},
 };
}
