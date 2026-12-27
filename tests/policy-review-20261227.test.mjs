import test from 'node:test';
import assert from 'node:assert/strict';
import {cityPolicy,regions,cityOptions,medicalPlans} from '../public/assets/city-policies.js';
import {calculate,calculateBatch} from '../public/assets/calculators.js';
import {contributionBases} from '../public/assets/contribution-engine.js';
const id='five-insurances-housing-fund';

test('企业养老费率跨年独立于年度工资上下限',()=>{
 for(const [city] of cityOptions)for(const month of ['2026-12','2027-01','2027-06']){
  const v=cityPolicy(city,month).values;
  assert.deepEqual([v.pensionP,v.pensionC],[8,16],city+month);
  if(month>'2026-12' && [...regions.江苏,...regions.河北,...regions.浙江,'天津'].includes(city)){
   assert.equal(v.pensionMin,undefined);
   assert.equal(v.pensionMax,undefined);
   assert.equal(contributionBases({city,month,wage:12345}).pension.value,undefined);
  }
  const input={city,month,wage:10000,pensionBase:10000};
  const r=calculate(id,input);
  const row=r.contribution.rows.find(x=>x.label==='养老保险');
  assert.deepEqual([row.personal,row.company],[800,1600]);
  assert.deepEqual(calculateBatch(id,[input])[0].result,r);
 }
});
test('广东九城企业养老与北京五险的2026年度缴费基数均到次年6月',()=>{
 for(const city of [...regions['大湾区内地'],'北京']){
  for(const month of ['2026-12','2027-01','2027-06']){
   for(const [wage,gd,bj] of [[1200,5521,7270],[10000,10000,10000],[60000,27603,36348]]){
    const bases=contributionBases({month,wage,city});
    if(city==='北京'){
     for(const k of ['pension','medical','unemployment','injury'])assert.equal(bases[k].value,bj);
    }else assert.equal(bases.pension.value,gd);
   }
  }
  assert.equal(cityPolicy(city,'2027-07').values.pensionMax,undefined);
 }
 assert.equal(cityPolicy('北京','2027-01').values.unemploymentP,undefined);
});
test('苏州园区外与园区内分开计算，次年基数未确认不沿用',()=>{
 for(const [medicalPlan] of medicalPlans.苏州){
  const v=cityPolicy('苏州','2027-01',{medicalPlan}).values;
  assert.deepEqual([v.medicalMin,v.medicalMax,v.medicalC,v.medicalP,v.birthC,v.fixedP],
    [undefined,undefined,medicalPlan==='sip'?6:7,2,.8,5]);
 }
 assert.equal(cityPolicy('苏州','2027-04',{medicalPlan:'sip'}).values.medicalC,undefined);
 assert.equal(cityPolicy('苏州','2027-01').values.medicalC,undefined);
});
test('广东失业险分城市核定，最低工资调整不改上限，临时费率不自动跨年',()=>{
 for(const [city,min,max] of [['珠海',2300,36279],['东莞',2300,27702],['佛山',2300,31395],['中山',2300,29430],['惠州',2040,28710],['江门',2040,27627],['广州',2680],['深圳',2700]]){
  for(const month of ['2026-09','2026-12','2027-01','2027-06']){
   const v=cityPolicy(city,month).values;
   assert.deepEqual([v.unemploymentMin,v.unemploymentMax],[min,max],city+month);
   if(month>'2026-12')assert.equal(v.unemploymentC,undefined);
  }
 }
 assert.equal(cityPolicy('东莞','2026-08').values.unemploymentMin,2080);
 const input={city:'珠海',wage:50000,month:'2026-12',medicalPlan:'zhAccount'};
 const r=calculate(id,input).contribution.rows.find(x=>x.label==='失业保险');
 assert.deepEqual([r.base,r.personal,r.company],[36279,72.56,290.23]);
});
