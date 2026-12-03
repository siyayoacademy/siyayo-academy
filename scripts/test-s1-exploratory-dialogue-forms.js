#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const corpus = JSON.parse(fs.readFileSync(path.join(root, 'data/learning/experience-seeds.json'), 'utf8'));
const shopping = corpus.items.find(item => item.id === 'shopping-for-dinner');
for (const word of ['why', 'where', 'what']) {
const question = shopping.thinkingMind.find(item => item.questionWord === word);
assert.ok(question);
if(word==='what')assert.equal(question.assessmentTarget.skill,'what.use.object-question');
else if(word==='where')assert.deepEqual(question.assessmentTarget,{
  skill:'where.use.location-question',definitionPath:'data/learning/skills/where.json'
},'Shopping explicitly declares only the WHERE location pilot');
else assert.ok(!question.assessmentTarget, `Exploratory ${word} must not create an assessment target`);
assert.equal(question.assessmentResumeTarget,undefined,'Shopping does not recover a destination Session');
for (const tense of ['present', 'past', 'future']) {
  for (const form of ['affirmative', 'negative', 'interrogative']) {
    const turn = question.dialogueForms?.[tense]?.[form];
    assert.ok(turn, `Missing ${tense}/${form} dialogue turn`);
    for (const lang of ['en', 'es', 'pt']) {
      assert.ok(turn.question?.[lang]?.trim().endsWith('?'), `Missing question: ${tense}/${form}/${lang}`);
      assert.ok(turn.response?.[lang]?.trim(), `Missing response: ${tense}/${form}/${lang}`);
      assert.notEqual(turn.question[lang], turn.response[lang], 'Question and response must be distinct');
    }
  }
}
}
const runtime = fs.readFileSync(path.join(root, 'js/verb-explorer.js'), 'utf8');
assert.ok(runtime.includes('question.dialogueForms?.[experienceTense]?.[experienceForm]'), 'Lines must select the declared tense and form');
// Execute the real selector: a nested illustrative-status branch must not
// invalidate the existing fail-closed contract for a missing ordinary turn.
const start=runtime.indexOf('function dialogueLines('),end=runtime.indexOf('\nfunction ',start);
assert.ok(start>=0&&end>start,'production dialogueLines must be present');
for(const language of ['en','es','pt']){
  const ctx={window:{},experienceLanguage:language,experienceTense:'past',experienceForm:'negative',activeThinkingQuestion:x=>x.thinkingMind[0],whatCanonicalPracticeLine:()=>[]};
  vm.createContext(ctx);vm.runInContext(runtime.slice(start,end),ctx);
  const what=structuredClone(shopping.thinkingMind.find(q=>q.questionWord==='what'));
  const positive=ctx.dialogueLines({thinkingMind:[what]});
  assert.equal(positive[0].text,what.dialogueForms.past.negative.question[language]);
  assert.equal(positive[1].text,what.dialogueForms.past.negative.response[language]);
  delete what.dialogueForms.past.negative;
  assert.equal(ctx.dialogueLines({thinkingMind:[what]}).length,0,'Missing ordinary turn must remain absent');
  const illustrative=structuredClone(corpus.items.flatMap(x=>x.thinkingMind).find(q=>q.dialogueStatus));
  assert.ok(illustrative,'must exercise an authored illustrative question');
  delete illustrative.dialogueForms.past;
  const gap=ctx.dialogueLines({thinkingMind:[illustrative]});
  assert.equal(gap.length,1);assert.equal(gap[0].noSpeech,true);assert.equal(gap[0].role,'CORPUS AUTHORING STATUS');
}
console.log('PASS — S1 WHY, WHERE and WHAT provide 81 grounded question/response pairs; WHAT and the WHERE location pilot are explicit targets, while WHY remains exploratory.');
