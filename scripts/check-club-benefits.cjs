// Run: node scripts/check-club-benefits.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const source=fs.readFileSync(path.join(__dirname,'../lib/club/benefitPolicy.ts'),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const mod={exports:{}};
new Function('module','exports',compiled)(mod,mod.exports);
const decide=mod.exports.clubRateDecision;
const input={product:'hotel',activeMember:true,currency:'EUR',publicPriceMinor:100000,supplierCostMinor:82000,otherCostMinor:1000,minimumProfitMinor:1000,supplierFloorMinor:85000,sameConditions:true,supplierRulesVerified:true,memberChannelVerified:true,noUnapprovedStacking:true};
assert.deepEqual(decide(input),{allowed:true,discountMinor:10000,memberPriceMinor:90000,marginMinor:7000,currency:'EUR'});
for(const override of [{product:'flight'},{activeMember:false},{sameConditions:false},{supplierRulesVerified:false},{memberChannelVerified:false},{noUnapprovedStacking:false},{supplierCostMinor:91000},{supplierFloorMinor:95000},{minimumProfitMinor:0},{publicPriceMinor:Infinity},{otherCostMinor:-1}])assert.equal(decide({...input,...override}).allowed,false);
assert.equal(decide({...input,publicPriceMinor:100001}).memberPriceMinor,90001);
console.log('Club benefit policy checks passed');
