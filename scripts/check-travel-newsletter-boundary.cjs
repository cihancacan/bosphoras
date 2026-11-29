'use strict';
const assert=require('node:assert/strict');
const {resolveNewsletterOrigin,readNewsletterBody}=require('../lib/travel/newsletterBoundary');
(async()=>{
 assert.equal(resolveNewsletterOrigin({VERCEL_ENV:'production',VERCEL_URL:'evil.example'}),'https://www.bosphoras.com');
 assert.equal(resolveNewsletterOrigin({VERCEL_ENV:'preview',VERCEL_URL:'bosphoras-preview.vercel.app'}),null);
 assert.equal(resolveNewsletterOrigin({VERCEL_ENV:'preview',VERCEL_URL:'bosphoras-preview.vercel.app',TRAVEL_NEWSLETTER_PREVIEW_ENABLED:'true'}),'https://bosphoras-preview.vercel.app');
 for(const url of ['evil.example','bosphoras-preview.vercel.app.evil.example','https://bosphoras-preview.vercel.app','bosphoras-preview.vercel.app/path','bosphoras-preview.vercel.app:443'])assert.equal(resolveNewsletterOrigin({VERCEL_ENV:'preview',VERCEL_URL:url,TRAVEL_NEWSLETTER_PREVIEW_ENABLED:'true'}),null);
 const req=(body,type='application/json',headers={})=>new Request('https://example.test/api/travel-newsletter',{method:'POST',headers:{'content-type':type,...headers},body});
 assert.deepEqual(await readNewsletterBody(req('{"action":"subscribe","consent":true}')),{action:'subscribe',consent:true});
 assert.deepEqual(await readNewsletterBody(req('action=confirm&locale=fr','application/x-www-form-urlencoded')),{action:'confirm',locale:'fr'});
 for(const body of ['null','[]','"abc"','{','{"x":"'+('x'.repeat(4100))+'"}'])assert.equal(await readNewsletterBody(req(body)),null);
 assert.equal(await readNewsletterBody(req('{"x":1}','text/plain')),null);
 assert.equal(await readNewsletterBody(req('{"x":1}','application/json',{'content-length':'5000'})),null);
 console.log('Newsletter boundary checks passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
