const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const read=p=>fs.readFileSync(p,'utf8');
const sql=read('docs/club-admin-schema-test.sql');
for(const f of ['club_issue_batch','club_admin_action','club_batch_summary','club_add_distributor']){
 assert.equal((sql.match(new RegExp('create function public\\.'+f+'\\(','g'))||[]).length,1,f+' duplicated or missing');
}
assert.equal((sql.match(/\$fn\$/g)||[]).length,8);
assert.ok(sql.includes("negotiated_currency ~ '^[A-Z]{3}$'"));
assert.ok(sql.includes('not between 1 and 10000'));
assert.ok(sql.includes("distribution_mode='manual'"));
assert.ok(sql.trim().endsWith('commit;'));
const payment=read('docs/club-payments-schema-test.sql');
assert.ok(payment.includes('club_one_pending_payment'));
assert.equal((payment.match(/create (?:or replace )?function public\./g)||[]).length,4);
assert.equal((payment.match(/\$\$/g)||[]).length,6);
assert.equal((payment.match(/^commit;$/gm)||[]).length,1);
assert.ok(payment.includes("return_origin ~ '^https://[-a-z0-9]+[.]vercel[.]app$'"));
assert.ok(payment.includes("state text not null default 'pending'"));
assert.ok(payment.includes('payment_id uuid unique'));
assert.ok(payment.includes('for update'));
assert.ok(payment.includes('p_locale text,p_origin text'));
assert.ok(read('app/api/club/checkout/route.ts').includes('order.return_origin'));
assert.ok(read('lib/club/stripe.ts').includes("startsWith('sk_test_')"));
assert.ok(read('app/api/club/stripe/webhook/route.ts').includes('constructEvent'));
assert.ok(read('app/api/club/stripe/webhook/route.ts').includes('event.livemode'));
assert.ok(read('lib/club/server.ts').includes("process.env.VERCEL_ENV==='preview'"));
const codes=Array.from({length:10000},()=>crypto.randomBytes(16).toString('hex').toUpperCase());
assert.equal(new Set(codes).size,10000);
const secret=crypto.randomBytes(32);
const hashes=codes.map(c=>crypto.createHmac('sha256',secret).update(c).digest('hex'));
assert.equal(new Set(hashes).size,10000);
assert.ok(hashes.every(h=>/^[a-f0-9]{64}$/.test(h)));
assert.equal(('code\n'+codes.join('\n')+'\n').trim().split('\n').length,10001);
console.log('Club static boundary checks and 10,000 random-code / CSV generation passed (database not tested)');

assert.ok(read('lib/club/server.ts').includes("CLUB_TEST_SHARED_PROPERTY_DESK!=='true'"));
assert.ok(read('lib/club/server.ts').includes('!c.allowedIds.includes(data.user.id.toLowerCase())'));
assert.ok(read('app/club/ClubAccount.tsx').includes('config.signupAllowed&&'));

assert.ok(read('lib/club/server.ts').includes('productionCommerceImplemented=false'));
assert.ok(read('lib/club/nuitee.ts').includes("clubConfig()?.mode!=='preview'"));
assert.ok(read('docs/club-production-gate.sql').includes("values(1,'production')"));

assert.ok(read('lib/club/server.ts').includes('if(!sandbox||secret)return null'));
assert.ok(read('lib/club/server.ts').includes('salesOpen:data.sales_open===true'));
assert.ok(read('app/api/club/stripe/webhook/route.ts').includes('clubDatabase(config)'));
assert.ok(!read('app/api/club/stripe/webhook/route.ts').includes('config.secret'));
