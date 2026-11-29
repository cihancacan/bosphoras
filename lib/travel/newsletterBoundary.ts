// Canonical production origin; preview links only on the explicitly opted-in deployment.
// Never build subscriber links from a request Host or forwarded header.
export function resolveNewsletterOrigin(env: Record<string,string|undefined>): string | null {
  if (env.VERCEL_ENV === 'production') return 'https://www.bosphoras.com';
  if (env.VERCEL_ENV !== 'preview' || env.TRAVEL_NEWSLETTER_PREVIEW_ENABLED !== 'true' || !env.VERCEL_URL) return null;
  const hostname=env.VERCEL_URL.toLowerCase();
  if (!/^bosphoras-[a-z0-9-]+\.vercel\.app$/.test(hostname)) return null;
  return 'https://'+hostname;
}
export const MAX_NEWSLETTER_BODY_BYTES=4096;
export async function readNewsletterBody(request:Request): Promise<Record<string,unknown> | null> {
  const contentLength=request.headers.get('content-length');
  if(contentLength!==null && (!/^\d+$/.test(contentLength) || Number(contentLength)>MAX_NEWSLETTER_BODY_BYTES))return null;
  const type=(request.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
  if(type!=='application/json'&&type!=='application/x-www-form-urlencoded')return null;
  if(!request.body)return null;
  const reader=request.body.getReader();
  const decoder=new TextDecoder('utf-8',{fatal:true});
  let count=0,body='';
  try {
    for(;;){const part=await reader.read();if(part.done)break;count+=part.value.byteLength;
      if(count>MAX_NEWSLETTER_BODY_BYTES){await reader.cancel();return null;}
      body+=decoder.decode(part.value,{stream:true});}
    body+=decoder.decode();
    const value:unknown=type==='application/json'?JSON.parse(body):Object.fromEntries(new URLSearchParams(body));
    if(!value||typeof value!=='object'||Array.isArray(value))return null;
    return value as Record<string,unknown>;
  } catch { return null; } finally { reader.releaseLock(); }
}

// Preview shares the restricted database with production, but only its controlled
// test mailbox may be mutated. Null means fail closed; undefined means production.
export function newsletterMutationScope(env:Record<string,string|undefined>):string|undefined|null {
  if(env.VERCEL_ENV==='production')return undefined;
  if(env.VERCEL_ENV!=='preview'||env.TRAVEL_NEWSLETTER_PREVIEW_ENABLED!=='true')return null;
  const email=env.TRAVEL_NEWSLETTER_TEST_EMAIL?.trim().toLowerCase();
  return email&&email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?email:null;
}

// SMTP acceptance is distinct from mailbox delivery.
export function smtpAcceptedRecipient(result:unknown,email:string):boolean {
 if(!result||typeof result!=='object')return false;
 const r=result as {accepted?:unknown};
 return Array.isArray(r.accepted)&&r.accepted.some(v=>typeof v==='string'&&v.trim().toLowerCase()===email.trim().toLowerCase());
}
export function newsletterResult(reserved:boolean,accepted:boolean,preview:boolean):'sent'|'received'|'deferred'|'delivery_failed'{
 if(!reserved)return preview?'deferred':'received';
 return accepted?(preview?'sent':'received'):'delivery_failed';
}
export function smtpFailureKind(error:unknown):string{
 const code=typeof error==='object'&&error!==null?(error as {code?:unknown}).code:undefined;
 return typeof code==='string'&&['EAUTH','ECONNECTION','ETIMEDOUT','ESOCKET','EENVELOPE','EMESSAGE','EDNS','ETLS'].includes(code)?code:'UNKNOWN';
}

// A no-referrer navigation can serialize its Origin as "null". The only
// fallback is a token form navigated from the same origin, as attested by
// browser-controlled Fetch Metadata. JSON signups retain the exact check.
export function newsletterFormRequest(request:Request):boolean{
 return (request.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()==='application/x-www-form-urlencoded';
}
export function newsletterPostOriginAllowed(request:Request,publicOrigin:string|null,form:boolean):boolean{
 if(!publicOrigin)return false;
 const actual=request.headers.get('origin');
 const site=request.headers.get('sec-fetch-site');
 if(site==='cross-site'||site==='same-site')return false;
 if(actual===publicOrigin)return true;
 return form&&(actual===null||actual==='null')&&site==='same-origin'&&request.headers.get('sec-fetch-mode')==='navigate'&&request.headers.get('sec-fetch-dest')==='document';
}
