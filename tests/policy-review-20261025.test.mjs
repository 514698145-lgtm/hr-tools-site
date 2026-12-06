import test from 'node:test';
import assert from 'node:assert/strict';
import {cityPolicy} from '../public/assets/city-policies.js';
import {contributionBases} from '../public/assets/contribution-engine.js';
import {calculate,calculateBatch} from '../public/assets/calculators.js';
import {contributionRateRows} from '../public/assets/contribution-rate-table.js';
const id='five-insurances-housing-fund';

test('浙江医保历史月份不倒套，嘉兴按市办法从11月核定',()=>{
 const p=cityPolicy('嘉兴','2026-10');
 assert.equal(p.values.medicalMin,undefined);
 assert.equal(p.values.medicalMax,undefined);
 assert.equal(p.values.pensionMin,5122);
 assert.ok(p.pending.some(x=>x.status==='历史医保调基时点待核验'));
 assert.ok(p.notes.some(x=>x.text.includes('11月起')));
 assert.equal(contributionBases({city:'嘉兴',month:'2026-10',wage:1000}).medical.value,undefined);
 assert.equal(contributionBases({city:'嘉兴',month:'2026-10',wage:1000,medicalBase:4986}).medical.value,4986);
 assert.equal(cityPolicy('杭州','2026-10').values.medicalMin,undefined);
 assert.equal(cityPolicy('杭州','2026-11').values.medicalMin,5122);
 assert.equal(cityPolicy('嘉兴','2026-11').values.medicalMin,5122);
 assert.deepEqual([p.values.medicalP,p.values.medicalC,p.values.birthC],[2,9,0]);
 assert.equal(contributionBases({city:'嘉兴',month:'2026-11',wage:30000}).medical.value,25611);
});

test('常州新原文表的年度跨年边界准确，公积金不套用社保基数',()=>{
 for(const month of ['2026-07','2026-10','2027-06']){
  const p=cityPolicy('常州',month);
  assert.equal(p.values.fundMin,2660);assert.equal(p.values.fundMax,34080);
  assert.equal(p.values.fundRateMax,12);
  assert.ok(p.evidence.fundMax.source.url.endsWith('/13939.html'));
 }
 assert.equal(cityPolicy('常州','2026-06').values.fundMax,undefined);
 assert.equal(cityPolicy('常州','2027-07').values.fundMax,undefined);
});

test('惠州两类在职医保、生育已含和固定基数附加费不重复混算',()=>{
 for(const [medicalPlan,personal,company]of [['hzAccount',200,560],['hzSingle',0,400]]){
  const d={city:'惠州',month:'2026-10',wage:10000,medicalPlan};
  const r=calculate(id,d),rows=r.contribution.rows;
  assert.equal(rows.find(x=>x.label==='医疗保险').personal,personal);
  assert.equal(rows.find(x=>x.label==='医疗保险').company,company);
  assert.equal(rows.find(x=>x.label==='生育保险（单列部分）').company,0);
  assert.equal(rows.find(x=>x.label==='医疗附加').company,0);
  assert.equal(rows.find(x=>x.label==='固定附加费').company,null);
  assert.ok(r.partial);assert.ok(r.messages.some(x=>x.includes('7438')));
  assert.deepEqual(calculateBatch(id,[d])[0].result.contribution,r.contribution);
 }
 const absent=cityPolicy('惠州','2026-10');
 assert.equal(absent.values.medicalC,undefined);
 assert.equal(contributionBases({city:'惠州',month:'2026-10',wage:30000}).medical.value,22315);
});

test('惠州失业保险分三个缴费时段，公积金不采用最低工资公告作下限',()=>{
 for(const [month,min,max] of [['2026-06',1850,26520],['2026-07',1850,28710],['2026-09',2040,28710]]){
  const p=cityPolicy('惠州',month);
  assert.deepEqual([p.values.unemploymentMin,p.values.unemploymentMax,p.values.unemploymentP,p.values.unemploymentC],[min,max,.2,.8]);
  const d={city:'惠州',month,wage:30000,medicalPlan:'hzAccount'};
  const r=calculate(id,d);
  assert.equal(r.contribution.rows.find(x=>x.label==='失业保险').company,Math.round(max*.8)/100);
  assert.deepEqual(calculateBatch(id,[d])[0].result,r);
 }
 assert.equal(cityPolicy('惠州','2026-12').values.fundMin,undefined);
 assert.equal(cityPolicy('惠州','2026-12').values.injuryMin,undefined);
});

test('惠州职工医保在12月换档，长护险与医保共用基数并分别计入个人和公司',()=>{
 for(const [medicalPlan,personal,novemberCompany,decemberCompany] of [
  ['hzAccount',200,560,545],['hzSingle',0,400,385]
 ]){
  const d={city:'惠州',month:'2026-12',wage:10000,medicalPlan,fixedC:7.44};
  const november=calculate(id,{...d,month:'2026-11'}).contribution;
  assert.equal(november.rows.find(x=>x.label==='医疗保险').company,novemberCompany);
  assert.ok(!november.rows.some(x=>x.label==='长期护理保险'));
  const result=calculate(id,d), contribution=result.contribution;
  const row=label=>contribution.rows.find(x=>x.label===label);
  assert.deepEqual([row('医疗保险').personal,row('医疗保险').company],[personal,decemberCompany]);
  assert.deepEqual(row('长期护理保险'),{label:'长期护理保险',base:10000,personalRate:.15,companyRate:.15,personal:15,company:15});
  assert.equal(row('生育保险（单列部分）').company,0);
  assert.equal(row('固定附加费').company,7.44);
  assert.equal(contribution.company,november.company);
  assert.equal(contribution.personal,november.personal+15);
  assert.deepEqual(calculateBatch(id,[d])[0].result,result);
  assert.equal(cityPolicy('惠州','2027-01',d).values.medicalMin,undefined);
 }
 const d={city:'惠州',month:'2026-12',wage:10000};
 const p=cityPolicy(d.city,d.month,d);
 assert.equal(p.values.medicalC,undefined);
 const bases=contributionBases(d,p);
 assert.match(contributionRateRows({d,p,bases,range:()=>'',extra:true}),/长期护理保险<\/th><td>0\.15%<\/td><td>0\.15%<\/td>/);
 for(const [medicalWage,base,amount] of [[1000,4463,6.69],[30000,22315,33.47]]){
  const row=calculate(id,{...d,medicalWage}).contribution.rows.find(x=>x.label==='长期护理保险');
  assert.deepEqual([row.base,row.personal,row.company],[base,amount,amount]);
 }
});

test('江门缴存参数分期间生效，支持单位与个人比例分开并校验高低',()=>{
 const august=cityPolicy('江门','2026-08').values;
 assert.deepEqual([august.fundMin,august.fundMax,august.fundRateMax,august.fundRounding],[1850,27628,12,0]);
 assert.equal(cityPolicy('江门','2026-09').values.fundMin,undefined);
 assert.equal(cityPolicy('江门','2027-06').values.fundMax,27628);
 assert.equal(cityPolicy('江门','2027-07').values.fundMax,undefined);
 const d={city:'江门',month:'2026-11',wage:10010,fundBase:10010,fundRate:7,fundCompanyRate:6};
 const r=calculate(id,d),fund=r.contribution.rows.find(x=>x.label==='住房公积金');
 assert.deepEqual([fund.personal,fund.company],[701,601]);
 assert.deepEqual(calculateBatch(id,[d])[0].result,r);
 assert.throws(()=>calculate(id,{...d,fundCompanyRate:8}),/不得高于/);
});

test('肇庆附表按险种和月份采用，旧养老表不能覆盖10月省级新通知',()=>{
 const p=cityPolicy('肇庆','2026-10');
 assert.equal(p.values.pensionMin,5521);assert.equal(p.values.pensionMax,27603);
 assert.equal(p.values.medicalMin,4520);assert.equal(p.values.medicalMax,22599);
 assert.equal(p.values.unemploymentMin,2040);assert.equal(p.values.unemploymentMax,28220);
 assert.equal(cityPolicy('肇庆','2026-08').values.unemploymentMin,undefined);
 const d={city:'肇庆',month:'2026-10',wage:30000};
 const r=calculate(id,d);
 assert.equal(r.contribution.rows.find(x=>x.label==='医疗保险').company,1423.74);
 assert.equal(r.contribution.rows.find(x=>x.label==='失业保险').company,225.76);
 assert.equal(r.contribution.rows.find(x=>x.label==='生育保险（单列部分）').company,0);
 assert.deepEqual(calculateBatch(id,[d])[0].result.contribution,r.contribution);
});

test('保定与雄安公积金分支保留核定输入，不将例外当全市统一值',()=>{
 const bd=cityPolicy('保定','2026-10'),xa=cityPolicy('雄安新区','2026-10');
 assert.equal(bd.values.fundMax,24345);assert.equal(bd.values.fundMin,undefined);
 assert.equal(xa.values.fundMin,2380);assert.equal(xa.values.fundMax,undefined);
 assert.ok(xa.notes.some(x=>x.text.includes('31267')&&x.text.includes('疏解')));
 for(const city of ['保定','雄安新区']){
  assert.equal(contributionBases({city,month:'2026-10',wage:10000}).fund.value,undefined);
  assert.equal(contributionBases({city,month:'2026-10',wage:10000,fundBase:10000}).fund.value,10000);
 }
 assert.equal(cityPolicy('定州','2026-10').values.fundMax,undefined);
});
