#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'verb-explorer.html'), 'utf8');
const runtime = fs.readFileSync(path.join(ROOT, 'js/verb-explorer.js'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/verb-explorer.css'), 'utf8');

assert.ok(html.includes('id="experienceGrammarLock"'), 'grammar lock indicator must exist');
assert.ok(runtime.includes('contextualChoiceIsActive(x)'), 'contextual choice guard must exist');
assert.ok(
  runtime.includes('button.disabled=locked') &&
  runtime.includes('button.setAttribute("aria-disabled",String(locked))'),
  'TENSE/MODE controls must be disabled accessibly while locked'
);
// Test the actual routing/lock functions instead of an obsolete two-argument
// spelling of contextualChoiceLines (the third argument controls REVIEW).
const names=['activeThinkingQuestion','contextualChoiceIsActive','grammarLockText','contextualRoleLabels','contextualChoiceReviewLine','contextualChoiceLines','setExperienceGrammarLock','dialogueLines'];
const source=names.map(name=>{
  const start=runtime.indexOf('function '+name+'('),end=runtime.indexOf('\nfunction ',start);
  assert.ok(start>=0&&end>start,'missing real function '+name);
  return runtime.slice(start,end);
}).join('\n');
const shopping=JSON.parse(fs.readFileSync(path.join(ROOT,'data/learning/experience-seeds.json'),'utf8')).items.find(x=>x.id==='shopping-for-dinner');
for(const language of ['en','es','pt']){
  const buttons=Array.from({length:6},()=>({setAttribute(key,value){this[key]=value;}})),indicator={};
  const ctx={window:{SIYAYOChoiceResolver:{}},experienceLanguage:language,experienceWordType:'verb',experiencePerspective:null,experienceQuestion:shopping.thinkingMind.findIndex(q=>q.questionWord==='which'),document:{querySelectorAll:()=>buttons,getElementById:()=>indicator}};
  vm.createContext(ctx);vm.runInContext(source,ctx);
  for(const tense of ['present','past','future'])for(const form of ['affirmative','negative','interrogative']){
    ctx.experienceTense=tense;ctx.experienceForm=form;
    ctx.setExperienceGrammarLock(shopping);
    assert.ok(buttons.every(b=>b.disabled===true&&b['aria-disabled']==='true'));
    assert.equal(indicator.hidden,false);
    const lines=ctx.dialogueLines(shopping);
    assert.equal(lines.length,2,'resolver owns review; no generic verb response');
    assert.equal(lines[0].text,shopping.thinkingMind[ctx.experienceQuestion].question[language]);
    assert.equal(lines[1].role,{en:'CANONICAL CHOICE',es:'ELECCIÓN CANÓNICA',pt:'ESCOLHA CANÔNICA'}[language]);
  }
  delete ctx.window.SIYAYOChoiceResolver;
  const fallback=ctx.dialogueLines(shopping);
  assert.equal(fallback.length,3);assert.equal(fallback[2].role,{en:'REVIEW',es:'REVISIÓN',pt:'REVISÃO'}[language]);
  ctx.experienceQuestion=shopping.thinkingMind.findIndex(q=>q.questionWord==='what');
  ctx.setExperienceGrammarLock(shopping);
  assert.ok(buttons.every(b=>b.disabled===false&&b['aria-disabled']==='false'));assert.equal(indicator.hidden,true);
}
for (const label of [
  'TENSE / MODE PAUSED · CONTEXTUAL CHOICE',
  'TIEMPO / MODO EN PAUSA · ELECCIÓN CONTEXTUAL',
  'TEMPO / MODO PAUSADOS · ESCOLHA CONTEXTUAL'
]) {
  assert.ok(runtime.includes(label), `missing trilingual lock label: ${label}`);
}
for (const role of [
  'CANONICAL CHOICE', 'REVIEW',
  'ELECCIÓN CANÓNICA', 'REVISIÓN',
  'ESCOLHA CANÔNICA', 'REVISÃO'
]) {
  assert.ok(runtime.includes(role), `missing localized contextual learning role: ${role}`);
}
assert.ok(runtime.includes('contextualRoleLabels(language)'), 'contextual role labels must be centralized');
assert.ok(css.includes('.gear-lock'), 'grammar lock must have a visible style');
assert.ok(css.includes('.gear-option:disabled'), 'locked gears must have a disabled style');
assert.ok(css.includes('scrollbar-color:#8f6a1e'), 'horizontal controls must use the SIYAYO gold scrollbar');
assert.ok(css.includes('::-webkit-scrollbar{height:6px}'), 'WebKit scrollbar must remain visually discreet');

console.log('PASS — 3C pauses TENSE/MODE during contextual choice resolution.');
console.log('PASS — the unrelated generic verb response is not rendered for WHICH.');
console.log('PASS — lock state, contextual roles and gold scrollbars are explicit in EN/ES/PT.');
