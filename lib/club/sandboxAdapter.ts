// Private preview database adapter. The query vocabulary is intentionally small and
// cannot address any schema other than club_sandbox. All caller values are parameters.
type Result = {rows:Record<string,any>[]};
type Query = (sql:string, params:unknown[])=>Promise<Result>;
const project='udbzytlmcnljlegmolcx';
const role='club_sandbox_login';
export function sandboxConnection(value:string|undefined){
 if(!value)return null;
 try{
  const u=new URL(value);
  const pooler=/^aws-[0-9]+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(u.hostname);
  if(u.protocol!=='postgresql:'||!u.password||u.pathname!=='/postgres'||u.hash||u.search||!(pooler&&u.port==='6543'&&u.username===role+'.'+project||u.hostname==='db.'+project+'.supabase.co'&&u.port==='5432'&&u.username===role))return null;
  return {host:u.hostname,port:Number(u.port),user:u.username,password:decodeURIComponent(u.password),database:'postgres'};
 }catch{return null;}
}
const tables:Record<string,readonly string[]>={
 club_runtime_gate:['id','mode','registration_open','supplier_benefit_verified','tax_ready','sales_open'],
 club_profiles:['user_id','member_number','created_at'],
 club_memberships:['id','user_id','status','starts_at','ends_at','created_at'],
 club_distributors:['id','name','slug','enabled'],
 club_activation_codes:['id','batch_id','distributor_id','status','expires_at','redeemed_at','created_at'],
 club_audit_logs:['id','event','subject_id','created_at'],
 club_payments:['id','currency','amount_minor','refunded_minor','state','created_at','return_origin'],
};
const rpcs:Record<string,{args:readonly string[];types:readonly string[];many?:boolean}>={
 hotel_booking_prepare:{args:['p_id','p_fingerprint','p_expires'],types:['text','text','timestamptz']},
 hotel_booking_claim:{args:['p_id','p_fingerprint'],types:['text','text']},
 hotel_booking_observe:{args:['p_id','p_state','p_reference'],types:['text','text','text']},
 club_begin_checkout:{args:['p_user','p_amount','p_currency','p_locale','p_origin'],types:['uuid','integer','text','text','text']},
 club_payment_event:{args:['p_order','p_kind','p_amount','p_currency','p_session','p_intent','p_refunded'],types:['uuid','text','integer','text','text','text','integer']},
 club_redeem_code:{args:['p_user','p_hash'],types:['uuid','text']},
 club_batch_summary:{args:[],types:[],many:true},
 club_payment_summary:{args:[],types:[],many:true},
 club_issue_batch:{args:['p_actor','p_distributor','p_label','p_hashes','p_expires','p_mode','p_currency','p_price'],types:['uuid','uuid','text','text[]','timestamptz','text','text','numeric']},
 club_admin_action:{args:['p_actor','p_action','p_id'],types:['uuid','text','uuid']},
 club_add_distributor:{args:['p_actor','p_slug','p_name'],types:['uuid','text','text']},
};
const failure=()=>({data:null,error:{message:'sandbox_database_unavailable'},count:null});
function identifier(table:string,col:string){
 if(!Object.hasOwn(tables,table)||!tables[table].includes(col))throw new Error('sandbox_query_denied');
 return '"'+col+'"';
}
class Selection implements PromiseLike<any>{
 private columns='';
 private conditions:string[]=[];
 private parameters:unknown[]=[];
 private ordering='';
 private max:number|undefined;
 private head=false;
 private shape:'many'|'one'|'maybe'='many';
 constructor(private query:Query,private table:string){}
 select(cols:string,opts?:{count?:string;head?:boolean}){
  this.columns=cols.split(',').map(col=>identifier(this.table,col)).join(',');
  if(opts&&(opts.count!=='exact'||opts.head!==true))throw new Error('sandbox_query_denied');
  this.head=!!opts;return this;
 }
 private param(v:unknown){this.parameters.push(v);return '$'+this.parameters.length;}
 private where(col:string,op:string,v:unknown){this.conditions.push(identifier(this.table,col)+' '+op+' '+this.param(v));return this;}
 eq(col:string,v:unknown){return this.where(col,'=',v);}
 gt(col:string,v:unknown){return this.where(col,'>',v);}
 lte(col:string,v:unknown){return this.where(col,'<=',v);}
 or(value:string){
  const prefix='expires_at.is.null,expires_at.gt.';
  const date=value.startsWith(prefix)?value.slice(prefix.length):'';
  if(this.table!=='club_activation_codes'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(date)||!Number.isFinite(Date.parse(date)))throw new Error('sandbox_query_denied');
  this.conditions.push('("expires_at" is null or "expires_at" > '+this.param(date)+')');return this;
 }
 order(col:string,opts?:{ascending?:boolean}){this.ordering=identifier(this.table,col)+(opts?.ascending===false?' desc':' asc');return this;}
 limit(n:number){if(!Number.isInteger(n)||n<1||n>100)throw new Error('sandbox_query_denied');this.max=n;return this;}
 single(){this.shape='one';return this;}
 maybeSingle(){this.shape='maybe';return this;}
 async execute(){
  try{
   if(!this.columns)throw new Error('sandbox_query_denied');
   const sql='select '+(this.head?'count(*)::integer as count':this.columns)+' from club_sandbox."'+this.table+'"'+(this.conditions.length?' where '+this.conditions.join(' and '):'')+(this.ordering&&!this.head?' order by '+this.ordering:'')+(this.max&&!this.head?' limit '+this.max:'');
   const {rows}=await this.query(sql,this.parameters);
   if(this.head)return {data:null,error:null,count:rows[0]?.count??0};
   if(this.shape!=='many'&&(rows.length>1||this.shape==='one'&&rows.length!==1))return failure();
   // Match Data API timestamp and bigint JSON semantics for current callers.
   const data=JSON.parse(JSON.stringify(this.shape==='many'?rows:rows[0]??null));
   return {data,error:null,count:null};
  }catch{return failure();}
 }
 then<TResult1=any,TResult2=never>(onfulfilled?:((value:any)=>TResult1|PromiseLike<TResult1>)|null,onrejected?:((reason:any)=>TResult2|PromiseLike<TResult2>)|null):PromiseLike<TResult1|TResult2>{return this.execute().then(onfulfilled,onrejected);}
 async upsert(values:{user_id:string},opts:{onConflict:string;ignoreDuplicates:boolean}){
  try{
   if(this.table!=='club_profiles'||Object.keys(values).join()!=='user_id'||opts?.onConflict!=='user_id'||opts.ignoreDuplicates!==true)throw new Error('sandbox_query_denied');
   await this.query('insert into club_sandbox.club_profiles(user_id) values($1::uuid) on conflict(user_id) do nothing',[values.user_id]);
   return {data:null,error:null,count:null};
  }catch{return failure();}
 }
}
export function sandboxAdapter(query:Query){
 return {
  from(table:string){if(!Object.hasOwn(tables,table))throw new Error('sandbox_query_denied');return new Selection(query,table);},
  async rpc(name:string,args:Record<string,unknown>={}){
   try{
    if(!Object.hasOwn(rpcs,name))throw new Error('sandbox_query_denied');
    const f=rpcs[name];
    if(Object.keys(args).length!==f.args.length||!f.args.every(k=>Object.hasOwn(args,k)))throw new Error('sandbox_query_denied');
    const call='club_sandbox."'+name+'"('+f.types.map((t,i)=>'$'+(i+1)+'::'+t).join(',')+')';
    const {rows}=await query(f.many?'select row_to_json(t) as data from '+call+' t':'select '+call+' as data',f.args.map(k=>args[k]));
    return {data:f.many?rows.map(r=>r.data):rows[0]?.data??null,error:null};
   }catch{return failure();}
  }
 };
}

// Public Supabase Root 2021 CA from the official Supabase CLI, pinned at
// a18f5ac581395b92690d34a559d707a55378c3f7 (prod-ca-2021.ts).
// Used exclusively for the scoped shared-project PostgreSQL connection.
const supabaseRoot2021=`-----BEGIN CERTIFICATE-----
MIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL
BQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l
dyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh
c2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow
azELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD
YXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug
Um9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW
QyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q
DmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2
GtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi
cvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4
O4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt
NaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX
uXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt
aUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU
tVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b
VW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6
jB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx
Cea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2
CMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P
o/bKiIz+Fq8=
-----END CERTIFICATE-----`;
export function sandboxTls(){return {ca:supabaseRoot2021,rejectUnauthorized:true as const};}
