import 'server-only';
import {createHmac} from 'node:crypto';
import {clubConfig} from './server';

export function clubNuiteeTestConfig(){
 if(clubConfig()?.mode!=='preview'||process.env.CLUB_TEST_NUITEE_SSO_ENABLED!=='true'||process.env.CLUB_TEST_NUITEE_ISOLATED_VERIFIED!=='true')return null;
 const origin=process.env.CLUB_TEST_NUITEE_ORIGIN?.trim();
 const key=process.env.CLUB_TEST_NUITEE_KEY?.trim();
 const ids=(process.env.CLUB_TEST_NUITEE_USER_IDS||'').split(',').map(s=>s.trim()).filter(s=>/^[0-9a-f-]{36}$/i.test(s));
 if(!origin||!key||!ids.length)return null;
 try{
  const u=new URL(origin);
  // No calls to existing live Bosphoras storefronts. Dedicated test storefront only.
  if(u.protocol!=='https:'||!/^[-a-z0-9]+\.nuitee\.link$/i.test(u.hostname)||u.hostname==='bosphoras.nuitee.link'||u.hostname==='bosphoras-luxury-stays.nuitee.link'||u.pathname!=='/'||u.search||u.hash||u.username||u.password||u.port)return null;
  return {origin:u.origin,key,ids};
 }catch{return null;}
}
export function buildNuiteeSso(input:{email:string;externalUserId:string;firstName:string;lastName:string;origin:string},key:string,now=Date.now()){
 const email=input.email.trim().toLowerCase();
 const timestamp=Math.floor(now/1000);
 const signature=createHmac('sha256',key).update(email+':'+timestamp+':'+input.externalUserId).digest('hex');
 return {email,externalUserId:input.externalUserId,firstName:input.firstName,lastName:input.lastName,timestamp,signature,redirectUrl:input.origin+'/hotels',language:'fr'};
}
export function validatedNuiteeLoginUrl(value:unknown,origin:string){
 if(typeof value!=='string'||value.length>8192)return null;
 try{
  const u=new URL(value);
  return u.origin===origin&&u.protocol==='https:'&&u.pathname==='/auth/magic-login'&&!u.username&&!u.password&&!u.hash&&u.searchParams.has('token')?value:null;
 }catch{return null;}
}
