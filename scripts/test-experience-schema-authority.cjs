// MR006-I02.C: reject authority mutations for the intended rule, not incidental errors.
const assert=require('node:assert/strict'),fs=require('node:fs');
const Ajv2020=require('ajv/dist/2020');
const Contract=require('../js/question-word-assessment-contract.js');
const schema=JSON.parse(fs.readFileSync('data/schemas/experience-seed.schema.json','utf8'));
const validate=new Ajv2020({strict:true,allErrors:true}).compile(schema);
let critical=0,illustrative=0,resume=0;
function reject(corpus,change,expected){
 const copy=structuredClone(corpus);change(copy);
 assert.equal(validate(copy),false,JSON.stringify(expected));
 assert.ok(validate.errors.some(e=>e.keyword===expected.keyword&&e.instancePath===expected.instancePath&&e.schemaPath===expected.schemaPath&&Object.entries(expected.params||{}).every(([k,v])=>e.params[k]===v)),JSON.stringify({expected,actual:validate.errors}));
 // Conditional diagnostics are expected; unrelated malformed fixtures must not mask the rule.
 assert.ok(validate.errors.every(e=>e.keyword===expected.keyword&&e.instancePath===expected.instancePath||e.keyword==='if'),JSON.stringify(validate.errors));
 critical++;
}
for(const name of ['experience-seeds','college-experience-seeds']){
 const corpus=JSON.parse(fs.readFileSync('data/learning/'+name+'.json','utf8'));
 assert.equal(validate(corpus),true,JSON.stringify(validate.errors));
 for(const[i,scene]of corpus.items.entries())for(const[j,q]of scene.thinkingMind.entries()){
  const at='/items/'+i+'/thinkingMind/'+j,select=c=>c.items[i].thinkingMind[j];
  if(q.assessmentResumeTarget){
   resume++;assert.equal(q.dialogueStatus,undefined);assert.equal(Contract.inspect(q).status,'ASSESSMENT_RESUME_ONLY');
  }
  if(!q.dialogueStatus)continue;
  illustrative++;
  assert.equal(q.assessmentTarget,undefined);assert.equal(q.assessmentResumeTarget,undefined);
  assert.equal(Contract.inspect(q).status,'OPPORTUNITY_ONLY');assert.equal(Contract.targetForSelection(q),null);
  for(const field of ['assessmentTarget','assessmentResumeTarget'])reject(corpus,c=>{select(c)[field]={skill:'where.use.location-question',definitionPath:'data/learning/skills/where.json'};},{keyword:'not',instancePath:at,schemaPath:'#/then/not'});
  for(const flag of ['assessmentAuthority','assessmentEvidence']){
   reject(corpus,c=>{select(c).dialogueStatus[flag]=true;},{keyword:'const',instancePath:at+'/dialogueStatus/'+flag,schemaPath:'#/properties/dialogueStatus/properties/'+flag+'/const',params:{allowedValue:false}});
   reject(corpus,c=>{delete select(c).dialogueStatus[flag];},{keyword:'required',instancePath:at+'/dialogueStatus',schemaPath:'#/properties/dialogueStatus/required',params:{missingProperty:flag}});
  }
  reject(corpus,c=>{select(c).dialogueStatus.grantCredit=true;},{keyword:'additionalProperties',instancePath:at+'/dialogueStatus',schemaPath:'#/properties/dialogueStatus/additionalProperties',params:{additionalProperty:'grantCredit'}});
 }
}
assert.equal(illustrative,5);assert.equal(resume,2);
console.log(`PASS ${critical} critical mutations rejected by exact keyword/path/parameters; ${illustrative} illustrative dialogues remain opportunity-only; ${resume} legitimate resume declarations preserved; both corpora valid.`);
