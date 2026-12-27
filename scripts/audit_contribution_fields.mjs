import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {cityOptions,medicalPlans} from '../public/assets/city-policies.js';
import {contributionFieldAudit} from '../public/assets/contribution-audit.js';
import {contributionTool} from '../public/assets/contribution-engine.js';
import {fieldsFor} from '../public/assets/hr-tools.js';
import {templateSheets,matchesHeader} from '../public/assets/import-template.js';
const headers=templateSheets(contributionTool)[0].rows[0];
const checked=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
const details=[];
const startYear=Number(checked.slice(0,4)), startMonth=Number(checked.slice(5,7));
// Check the current year and at least six months ahead, including the December boundary.
const last=Math.max(12,startMonth+6);
for(let m=1;m<=last;m++){
 const month=new Date(Date.UTC(startYear,m-1,1)).toISOString().slice(0,7);
 for(const [city] of cityOptions)for(const [medicalPlan] of [[''],...(medicalPlans[city]||[])]){
  const data={city,month,medicalPlan};
  const fields=fieldsFor(contributionTool,data),audit=contributionFieldAudit(data);
  for(const a of audit){
   const ref=`${city}/${month}/${medicalPlan}/${a.key}`;
   // Every prefilled rate/base is editable. Missing values must also have an input.
   assert.ok(fields.some(f=>f.key===a.key),ref);
   assert.ok(headers.some(h=>matchesHeader(h,contributionTool.fields.find(f=>f.key===a.key))),ref);
   if(!a.manual)assert.ok(a.sources.length,ref);
  }
  for(const key of ['otherSocialP','otherSocialC','otherFundP','otherFundC'])assert.ok(fields.some(f=>f.key===key));
  details.push({...data,fields:audit});
 }
}
await fs.mkdir('reports',{recursive:true});
await fs.writeFile(`reports/contribution-field-audit-${checked}.json`,JSON.stringify({
 checked,cities:cityOptions.length,scenarios:details.length,scope:'输入字段、导入字段与预填依据检查，政策内容须另行核验',details
},null,2));
console.log(`${details.length} city/month/plan scenarios checked for editable fields and import support.`);
