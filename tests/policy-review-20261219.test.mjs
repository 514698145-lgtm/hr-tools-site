import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate, calculateBatch} from '../public/assets/calculators.js';
import {cityPolicy} from '../public/assets/city-policies.js';

const tool = 'five-insurances-housing-fund';

test('中山医保、生育和长护险在12月拆分，2027年切换费基', () => {
 for (const [medicalPlan, personal, oldCompany, newCompany] of [
  ['zsAccount', 200, 580, 485], ['zsSingle', 70, 330, 235]
 ]) {
  const input = {city:'中山', month:'2026-12', wage:10000, medicalPlan};
  const november = calculate(tool, {...input, month:'2026-11'}).contribution.rows;
  assert.equal(november.find(row => row.label === '医疗保险').company, oldCompany);
  assert.ok(!november.some(row => row.label === '长期护理保险'));
  const result = calculate(tool, input);
  const row = label => result.contribution.rows.find(item => item.label === label);
  assert.deepEqual([row('医疗保险').personal, row('医疗保险').company], [personal, newCompany]);
  assert.equal(row('生育保险（单列部分）').company, 80);
  assert.deepEqual([row('长期护理保险').personal, row('长期护理保险').company], [15, 15]);
  assert.equal(newCompany + 80 + 15, oldCompany);
  assert.deepEqual(calculateBatch(tool, [input])[0].result, result);
  const lower = calculate(tool, {...input, medicalWage:1000}).contribution.bases.medical;
  const upper = calculate(tool, {...input, month:'2027-01', medicalWage:30000}).contribution.bases.medical;
  assert.deepEqual([lower.value, lower.max, upper.min, upper.value], [4252, 21258, 4692, 23460]);
 }
 assert.equal(cityPolicy('中山','2026-12').values.medicalC, undefined);
 assert.equal(cityPolicy('中山','2028-01',{medicalPlan:'zsAccount'}).values.medicalMax, undefined);
});

test('深圳2027年职工医保两个档次和单列生育按新上下限，保留2026年基数', () => {
 assert.equal(cityPolicy('深圳','2026-12').values.medicalMin, 6727);
 for (const [medicalPlan, personalRate, companyRate] of [['sz1', 2, 6], ['sz2', .5, 1.5]]) {
  const input = {city:'深圳', month:'2027-01', wage:40000, medicalPlan};
  const result = calculate(tool, input);
  const medical = result.contribution.rows.find(row => row.label === '医疗保险');
  const maternity = result.contribution.rows.find(row => row.label === '生育保险（单列部分）');
  assert.deepEqual([medical.base, medical.personalRate, medical.companyRate], [35940, personalRate, companyRate]);
  assert.deepEqual([maternity.base, maternity.company], [35940, 179.70]);
  assert.equal(calculate(tool, {...input, medicalWage:6000}).contribution.bases.medical.value, 7188);
  assert.deepEqual(calculateBatch(tool, [input])[0].result, result);
 }
 assert.equal(cityPolicy('深圳','2028-01').values.medicalMin, undefined);
});

test('广州全年费基、苏州分区医保与雄安个人账户扣费均按各自适用范围', () => {
 const gz = cityPolicy('广州','2026-12').values;
 assert.deepEqual([gz.medicalMin, gz.medicalMax, gz.medicalP, gz.medicalC, gz.birthC], [6234, 31170, 2, 6, .85]);
 const gzNext = cityPolicy('广州','2027-01').values;
 assert.deepEqual([gzNext.medicalMin, gzNext.medicalP, gzNext.medicalC, gzNext.birthC], [undefined, 2, 6, .85]);
 for (const [medicalPlan, companyRate] of [['wj', 7], ['other', 7], ['sip', 6]]) {
  const {medicalC, fixedP} = cityPolicy('苏州','2026-12',{medicalPlan}).values;
  assert.deepEqual([medicalC, fixedP], [companyRate, 5]);
 }
 const xa = cityPolicy('雄安新区','2026-12');
 assert.ok(xa.notes.some(note => note.text.includes('从医保个人账户扣缴')));
 assert.equal(xa.values.longTermCareP, undefined);
});


test('跨年社保基数仅续到已确认的社保年度，优惠费率各自到期', () => {
 for (const city of ['上海','广州','佛山']) {
  const expected = city === '上海' ? [7546, 37731] : [5521, 27603];
  for (const month of ['2026-12','2027-01','2027-06']) {
   const policy = cityPolicy(city,month).values;
   assert.deepEqual([policy.pensionMin, policy.pensionMax], expected);
   assert.deepEqual([policy.pensionP, policy.pensionC], [8,16]);
  }
  assert.equal(cityPolicy(city,'2027-07').values.pensionMax,undefined);
 }
 assert.equal(cityPolicy('上海','2027-02').values.medicalC,8.5);
 assert.equal(cityPolicy('上海','2027-03').values.medicalC,undefined);
 assert.equal(cityPolicy('上海','2027-03').values.medicalMax,37731);
 assert.equal(cityPolicy('苏州','2027-01').values.pensionMax,undefined);
});

test('石家庄医保单列生育，不套用河北养老失业工伤基数上限', () => {
 const input = {city:'石家庄',month:'2026-12',wage:30000,medicalBase:30000};
 const policy = cityPolicy(input.city,input.month).values;
 assert.deepEqual([policy.medicalMin, policy.medicalMax, policy.pensionMax], [5955.25,undefined,20382]);
 const result = calculate(tool,input);
 const row = label => result.contribution.rows.find(item=>item.label===label);
 assert.deepEqual([row('医疗保险').base,row('医疗保险').personal,row('医疗保险').company], [30000,600,1950]);
 assert.equal(row('生育保险（单列部分）').company,300);
 assert.deepEqual(calculateBatch(tool,[input])[0].result,result);
});
