// One-time provider schema/credential validation only; no events stored.
import {randomUUID} from 'node:crypto';
const {OPENAI_PIXEL_ID:pid,OPENAI_CONVERSIONS_API_KEY:key}=process.env;
if(!pid||!key){console.error('MEASUREMENT_VALIDATION missing server configuration');process.exit(1);}
const events=[{id:randomUUID(),type:'page_viewed',timestamp_ms:Date.now(),action_source:'web',source_url:'https://www.bosphoras.com/travel',opt_out:true,data:{type:'contents'}},{id:randomUUID(),type:'custom',custom_event_name:'hotel_search_submit',timestamp_ms:Date.now(),action_source:'web',source_url:'https://www.bosphoras.com/travel',opt_out:true,data:{type:'custom'}}];
try{const r=await fetch('https://bzr.openai.com/v1/events?pid='+encodeURIComponent(pid),{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({validate_only:true,integration_source:'bosphoras_travel',events}),signal:AbortSignal.timeout(10000),redirect:'error'});console.log('MEASUREMENT_VALIDATION',r.status,r.ok?'accepted_validation_only':'rejected');if(!r.ok)process.exitCode=1;}catch{console.error('MEASUREMENT_VALIDATION unavailable');process.exitCode=1;}
