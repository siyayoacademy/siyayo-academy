// MR006-I02.B: strict Draft 2020-12 corpus and authority-boundary regressions.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const Ajv2020=require('ajv/dist/2020');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const schema=read('data/schemas/experience-seed.schema.json');
const validate=new Ajv2020({strict:true,allErrors:true}).compile(schema);
const corpus=read('data/learning/experience-seeds.json');
let checks=0;
function check(data,expected,label){
  assert.equal(validate(data),expected,label+' '+JSON.stringify(validate.errors));
  checks++;
}
function mutation(label,change){
  const copy=structuredClone(corpus);
  change(copy);
  check(copy,false,label);
}
const question=(data,scene,word)=>data.items[scene].thinkingMind.find(q=>q.questionWord===word);
check(corpus,true,'Dinner corpus');
check(read('data/learning/college-experience-seeds.json'),true,'College corpus');

// Check every authored illustrative dialogue, not just a permissive miniature.
let illustrative=0;
for(const [i,scene] of corpus.items.entries())for(const [j,q] of scene.thinkingMind.entries()){
  if(!q.dialogueStatus)continue;
  illustrative++;
  const label=scene.id+'/'+q.questionWord;
  assert.equal(q.dialogueStatus.assessmentAuthority,false);
  assert.equal(q.dialogueStatus.assessmentEvidence,false);
  assert.equal(q.assessmentTarget,undefined);
  for(const flag of ['assessmentAuthority','assessmentEvidence']){
    mutation(label+' forbids '+flag,d=>{d.items[i].thinkingMind[j].dialogueStatus[flag]=true;});
    mutation(label+' requires '+flag,d=>{delete d.items[i].thinkingMind[j].dialogueStatus[flag];});
  }
  mutation(label+' forbids assessmentTarget',d=>{d.items[i].thinkingMind[j].assessmentTarget={skill:'what.use.object-question',definitionPath:'data/learning/skills/what.json'};});
  mutation(label+' requires illustrative kind',d=>{d.items[i].thinkingMind[j].dialogueStatus.kind='assessment';});
  mutation(label+' requires dialogueForms',d=>{delete d.items[i].thinkingMind[j].dialogueForms;});
  mutation(label+' rejects extra dialogueStatus fields',d=>{d.items[i].thinkingMind[j].dialogueStatus.grantCredit=true;});
}
assert.ok(illustrative>0,'must exercise real illustrative fixtures');

// Recognized alternate metadata shapes remain constrained and complete.
mutation('focus requires scalar or language map',d=>{delete question(d,0,'how-much').dependencyFocus.defaultFocusByLanguage;});
mutation('language focus requires PT',d=>{delete question(d,0,'how-much').dependencyFocus.defaultFocusByLanguage.pt;});
mutation('scalar focus must not be empty',d=>{question(d,0,'what').dependencyFocus.defaultFocus='';});
mutation('focus rejects undeclared fields',d=>{question(d,0,'what').dependencyFocus.unrestricted=true;});
mutation('probe requires alternative metadata',d=>{delete question(d,0,'why').dependencyHeadProbe.alternativeTokenIds;});
mutation('shared probe needs at least two alternatives',d=>{question(d,0,'why').dependencyHeadProbe.alternativeTokenIds=['prefer'];});
mutation('shared alternatives must be unique',d=>{question(d,0,'why').dependencyHeadProbe.alternativeTokenIds=['prefer','prefer'];});
mutation('shared alternatives must be token strings',d=>{question(d,0,'why').dependencyHeadProbe.alternativeTokenIds=['prefer',false];});
mutation('language alternatives require PT',d=>{delete question(d,0,'what').dependencyHeadProbe.alternativeTokenIdsByLanguage.pt;});

// Existing WHY free exploration must not silently acquire assessment authority.
for(const i of [0,1]){
  for(const flag of ['assessmentAuthority','assessmentEvidence']){
    mutation('WHY '+i+' forbids '+flag,d=>{question(d,i,'why').presentationGrounding[flag]=true;});
    mutation('WHY '+i+' requires '+flag,d=>{delete question(d,i,'why').presentationGrounding[flag];});
  }
  for(const field of ['assessmentTarget','assessmentResumeTarget'])mutation('WHY '+i+' forbids '+field,d=>{
    question(d,i,'why')[field]={skill:'why.use.contextual-reason',definitionPath:'data/learning/skills/why.json'};
  });
}
mutation('WHY rejects unknown fields',d=>{question(d,0,'why').presentationGrounding.authority=true;});
mutation('WHY reference-only referent',d=>{question(d,0,'why').presentationGrounding.referent.referenceOnly=false;});
mutation('WHY only authored tense',d=>{question(d,0,'why').presentationGrounding.tense='future';});
mutation('WHY complete translations',d=>{delete question(d,0,'why').presentationGrounding.alternatives[0].response.pt;});
mutation('pronoun ES cases reject unknown fields',d=>{question(d,0,'which').pronounComparison.cases[0].assessmentTarget={};});
mutation('pronoun PT cases require answer fixture',d=>{delete question(d,0,'which').pronounComparison.counterparts.pt.cases[0].expectedAlternativeId;});
mutation('pronoun counterpart must be PT',d=>{question(d,0,'which').pronounComparison.counterparts.pt.language='en';});
mutation('pronoun counterparts reject undeclared languages',d=>{question(d,0,'which').pronounComparison.counterparts.en={};});
mutation('entry mode must be explicit',d=>{question(d,2,'why').assessmentEntryFrom[0].entryMode='automatic';});
mutation('multi-hop requires explicit entryMode',d=>{delete question(d,2,'why').assessmentEntryFrom[0].entryMode;});
mutation('multi-hop is boolean',d=>{question(d,2,'why').assessmentEntryFrom[0].allowCanonicalMultiHop='true';});
mutation('entry rejects arbitrary authority',d=>{question(d,2,'why').assessmentEntryFrom[0].grantCredit=true;});
mutation('narrative never grants assessment authority',d=>{d.items[3].perspectives.concluding.assessmentAuthority=true;});
mutation('narrative tense requires authority boundary',d=>{delete d.items[3].perspectives.concluding.assessmentAuthority;});
mutation('narrative scope is explicit',d=>{d.items[3].perspectives.concluding.exampleScope='assessment';});
mutation('narrative tense is recognized',d=>{d.items[3].perspectives.concluding.exampleTense='unknown';});
mutation('unknown question fields still rejected',d=>{question(d,0,'what').grantCredit=true;});
mutation('unknown root fields still rejected',d=>{d.grantCredit=true;});
console.log(`PASS: strict Draft 2020-12; both corpora; ${illustrative} illustrative dialogues; ${checks} positive/negative checks; no authority escalation.`);
