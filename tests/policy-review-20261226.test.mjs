import test from 'node:test';
import assert from 'node:assert/strict';
import {cityPolicy} from '../public/assets/city-policies.js';
import {calculate,calculateBatch} from '../public/assets/calculators.js';

const id='five-insurances-housing-fund';
test('珠海两种医保分年度限额，2027年长护险同步封顶保底，生育不重复计费',()=>{
 for (const [medicalPlan,personal,company] of [['zhAccount',150,600],['zhSingle',0,300]]) {
  for(const [month,min,max,care] of [['2026-12',4775,27549,false],['2027-01',5521,27603,true],['2027-12',5521,27603,true]]) {
   for(const [wage,base] of [[1000,min],[10000,10000],[60000,max]]) {
    const input={city:'珠海',medicalPlan,month,wage};
    const result=calculate(id,input);
    const row=label=>result.contribution.rows.find(r=>r.label===label);
    const medical=row('医疗保险');
    assert.equal(medical.base,base);
    assert.equal(row('生育保险（单列部分）').company,0);
    if(wage===10000)assert.deepEqual([medical.personal,medical.company],[personal,company]);
    const ltc=row('长期护理保险');
    if(care){
     const amount=Math.round(base*0.15)/100;
     assert.deepEqual([ltc.base,ltc.personal,ltc.company],[base,amount,amount]);
    }else assert.equal(ltc,undefined);
    assert.deepEqual(calculateBatch(id,[input])[0].result,result);
   }
  }
 }
 assert.equal(cityPolicy('珠海','2027-01').values.medicalC,undefined);
 assert.equal(cityPolicy('珠海','2028-01',{medicalPlan:'zhSingle'}).values.medicalMin,undefined);
 assert.equal(cityPolicy('珠海','2031-12').values.longTermCareP,.15);
 assert.equal(cityPolicy('珠海','2032-01').values.longTermCareP,undefined);
});

test('天津普通单位医保费率与年度基数分别到期',()=>{
 for(const month of ['2026-03','2026-12','2027-01','2031-02']){
  const v=cityPolicy('天津',month).values;
  assert.deepEqual([v.medicalC,v.medicalP,v.birthC],[10.5,2,0]);
  if(month>'2026-12')assert.equal(v.medicalMin,undefined);
 }
 for(const month of ['2026-02','2031-03'])assert.equal(cityPolicy('天津',month).values.medicalC,undefined);
});

test('佛山公积金存量过渡期不强制套用新下限',()=>{
 for(const month of ['2026-09','2026-12','2027-06']){
  const p=cityPolicy('佛山',month);
  assert.equal(p.values.fundMin,undefined);
  assert.ok(p.notes.some(n=>n.text.includes('2300')&&n.text.includes('2080')));
 }
 assert.equal(cityPolicy('佛山','2027-07').values.fundMin,2300);
});
