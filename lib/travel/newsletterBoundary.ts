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
