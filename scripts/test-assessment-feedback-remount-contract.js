#!/usr/bin/env node
const assert=require('node:assert/strict'),fs=require('node:fs');
const files=[
  ['js/verb-explorer-what-assessment-live.js','WHAT'],
  ['js/verb-explorer-why-assessment-live.js','WHY'],
  ['js/verb-explorer-determiner-use-assessment-live.js','WHICH']
];
for(const [path,label] of files){
  const code=fs.readFileSync(path,'utf8');
  assert.match(code,/var feedbackMemory=Object\.create\(null\)/,label+' needs scoped feedback memory');
  const owner=label==='WHAT'?'authorized':'decision';
  assert.ok(code.includes("var feedbackKey="+owner+"&&decision.assessmentScope?decision.assessmentScope.key+'|'"),label+' feedback key must derive from its authorized canonical assessment scope');
  assert.match(code,/feedbackMemory\[feedbackKey\]=Object\.freeze\(\{text:feedback\.textContent\}\)/,label+' must store only presentation text');
  assert.match(code,/var savedFeedback=feedbackKey&&feedbackMemory\[feedbackKey\]/,label+' must restore only matching scope feedback');
  const restore=code.indexOf('var savedFeedback=feedbackKey&&feedbackMemory[feedbackKey]');
  const submit=code.lastIndexOf('submitObservedAttempt');
  assert.ok(restore>submit,label+' feedback restore must occur after handler wiring, not by resubmitting an Attempt');
}

// Exercise the production presenters, event adapters, probe evaluators and
// Evidence/Attempt boundaries. Only the DOM and the coordinator's receipt are
// simulated. Canonical Cycle/credit behavior is checked by its separate suites.
const vm=require('node:vm');
const Scope=require('../js/adaptive-assessment-scope.js');
const seeds=require('../data/learning/experience-seeds.json').items;
const nouns=require('../data/lexicon/nouns/nouns.json');
function exercise(code,word,language){
  const skill=require('../data/learning/skills/'+word+'.json');
  const origin=seeds[word==='what'?1:word==='why'?2:0];
  const next=seeds.find(e=>e.id===origin.toroidalNext.nextExperience);
  const nodes={};
  function descendants(el){return el.children.flatMap(child=>[child,...descendants(child)]);}
  function node(tag){
    return {tag,children:[],dataset:{},handlers:{},hidden:false,textContent:'',
      set id(v){this._id=v;nodes[v]=this;},get id(){return this._id;},
      set innerHTML(v){this._html=v;this.children=[];},get innerHTML(){return this._html||'';},
      appendChild(child){this.children.push(child);return child;},
      insertBefore(child){return this.appendChild(child);},
      replaceChildren(...children){this.children=children;},
      setAttribute(k,v){(this.attributes||(this.attributes={}))[k]=v;},
      querySelectorAll(selector){return descendants(this).filter(e=>selector.split(',').some(s=>s.trim().startsWith('.')&&(e.className||'').split(' ').includes(s.trim().slice(1))));},
      querySelector(selector){return this.querySelectorAll(selector)[0]||null;},
      addEventListener(type,fn){this.handlers[type]=fn;},
      click(){this.handlers.click?.({target:this});}
    };
  }
  const view=node('div');view.id='experienceView';
  const doc={getElementById:id=>nodes[id]||null,createElement:node};
  if(word==='which'){
    for(const id of ['determinerUseAssessmentPanel','determinerUseAssessmentOptions','determinerUseAssessmentFeedback']){
      const el=node('div');el.id=id;
    }
  }
  let state={currentExperienceId:origin.id,experienceLanguage:language},visualWord=word;
  function session(learner='learner-a',lang=language,from=origin.id){
    return {decision:{skill:skill.id,experienceId:from,
      assessmentScope:Scope.create({learnerId:learner,skill:skill.id,language:lang,originExperienceId:from})}};
  }
  let active={session:session()};
  const receipts=[],evidenceCalls=[],observations=[];
  const root={Object,Array,Set,document:doc,
    AdaptiveAttemptLoop:{toEvidencePacket(){throw Error('Presentation must not credit the learner');}},
    SIYAYOVerbExplorerCanonicalSkillSource:{getDefinition:()=>skill},
    SIYAYOVerbExplorerExperienceNavigation:{getExperience:id=>seeds.find(e=>e.id===id),getNouns:()=>nouns},
    SIYAYOVerbExplorerAdaptiveStateBridge:{getState:()=>state},
    SIYAYOVerbExplorerExperienceRuntime:{activeQuestionWord:()=>visualWord},
    SIYAYOPatitaInteractionTrail:{recordOutcome:record=>observations.push(record)},
    SIYAYOVerbExplorerAdaptiveCoordinator:{
      snapshot:()=>active,
      submitObservedAttempt(attempt,event){
        assert.equal(attempt.occurrenceId,event.occurrenceId);
        receipts.push({attempt,event});
        return {cycleResult:{contractEvaluation:{status:'WAITING_FOR_EVIDENCE',satisfied:false}}};
      }
    }
  };
  root.globalThis=root;
  vm.createContext(root);
  function load(file){vm.runInContext(fs.readFileSync('js/'+file+'.js','utf8'),root,{filename:file});}
  load('verb-explorer-learner-event');
  const prefixes=word==='which'?['DeterminerUseProbe','DeterminerUseTransferProbe']:
    [word==='what'?'WhatObjectQuestionProbe':'WhyContextualReasonProbe'];
  for(const prefix of prefixes){
    const file='adaptive-'+prefix.replace(/[A-Z]/g,(c,i)=>(i?'-':'')+c.toLowerCase());
    for(const [suffix,part] of [['SpecificationSource','specification-source'],['Result','result'],['EvidenceBridge','evidence-bridge'],['AttemptBoundary','attempt-boundary']]){
      const api=require('../js/'+file+'-'+part+'.js');
      root['Adaptive'+prefix+suffix]=suffix==='EvidenceBridge'?{fromResult(input){evidenceCalls.push(input);return api.fromResult(input);}}:api;
    }
    if(word==='which'){
      root['Adaptive'+prefix+'Presenter']=require('../js/'+file+'-presenter.js');
      root['SIYAYO'+prefix+'SupportSensor']=require('../js/'+file+'-support-sensor.js').create();
      load(file+'-browser-wire');
    }
  }
  vm.runInContext(code,root,{filename:'production-'+word});
  const live=root['SIYAYOVerbExplorer'+(word==='which'?'DeterminerUse':word==='what'?'What':'Why')+'AssessmentLive'];
  const panel=()=>nodes[word==='which'?'determinerUseAssessmentPanel':word+'AssessmentPanel'];
  const feedback=()=>word==='which'?nodes.determinerUseAssessmentFeedback:panel().children.at(-1);
  const mount=(experience=origin,lang=language)=>live.mount({document:doc,experience,language:lang,exploratoryDefinition:skill});
  function response(){
    if(word==='which'){
      const binding=nodes.determinerUseAssessmentOptions.__siyayoDeterminerUseProbeBinding;
      assert.ok(binding,'WHICH real wire binding');
      const target={dataset:{determinerUseProbeSelect:'cheese'},closest(){return this;}};
      // Capture this generation's callback, not the container's current binding.
      // A detached old button does not bubble into a newly mounted container.
      return ()=>binding.onEvent(binding.learnerEvents.fromDeterminerUseProbeSelect('cheese',{
        currentExperienceId:binding.view.experienceId,language:binding.view.language,
        dimension:binding.view.dimension,targetForm:binding.view.targetForm,targetNoun:binding.view.targetNoun
      }),target);
    }
    const button=descendants(panel()).find(e=>e.className===word+'-probe-option');
    assert.ok(button,'real response button');return ()=>button.click();
  }
  const counts=()=>[receipts.length,evidenceCalls.length,observations.length];
  assert.equal(mount(),true,word+' authorized mount');
  response()();
  assert.equal(receipts.length,1,word+' one observed Attempt');
  assert.equal(receipts[0].attempt.result,'pass',word+' independent first question-word/cheese fixture');
  assert.equal(evidenceCalls.length,1);
  const saved=feedback().textContent,before=counts(),old=response(),owned=active;
  assert.ok(saved&&!saved.includes('GREEN PASS'),'receipt alone is not contract closure');
  assert.equal(mount(),true);
  assert.equal(feedback().textContent,saved,word+' same scope restores feedback');
  old();assert.deepEqual(counts(),before,word+' remount never replays stale controls or Evidence');

  const stale=response();
  active={session:session('learner-b')};
  stale();assert.deepEqual(counts(),before,word+' session switch invalidates listener');
  assert.equal(mount(),true);
  assert.equal(feedback().hidden,true,word+' identity isolation');
  active={session:session('learner-a',language==='en'?'es':'en')};
  assert.equal(mount(origin,language==='en'?'es':'en'),true);
  assert.equal(feedback().hidden,true,word+' language isolation');
  active=owned;
  assert.equal(mount(next),true);
  assert.equal(feedback().hidden,true,word+' experience isolation');
  active={session:session('learner-a',language,next.id)};
  // Some contracts do not offer the same probes at a different origin.
  mount(next);
  assert.ok(panel().hidden||feedback()?.hidden!==false||feedback().textContent!==saved,word+' origin isolation');

  active=owned;assert.equal(mount(),true);
  assert.equal(feedback().textContent,saved,word+' return to canonical scope');
  // The canonical scope is learner/skill/language/origin, not a Session id.
  // Recreating that same scope may restore text; old Session listeners may not act.
  const previous=response();
  active={session:session()};previous();
  assert.deepEqual(counts(),before,word+' new Session cannot reuse old listener');
  assert.equal(mount(),true);
  assert.equal(feedback().textContent,saved);
  for(const drift of ['language','experience','word']){
    const click=response();
    if(drift==='language')state.experienceLanguage='xx';
    if(drift==='experience')state.currentExperienceId='unrelated';
    if(drift==='word')visualWord='where';
    click();assert.deepEqual(counts(),before,word+' stale '+drift+' blocked');
    state={currentExperienceId:origin.id,experienceLanguage:language};visualWord=word;
  }
  // A foreign decision retaining a former scope must not give WHAT exploration
  // access to authorized feedback. WHY returns to its separate free-study path;
  // WHICH's canonical panel refuses the unauthorized decision.
  active={session:{decision:{...owned.session.decision,skill:'unrelated'}}};
  const foreignMounted=mount();
  if(word==='what'){
    assert.equal(foreignMounted,true);
    assert.equal(panel().dataset.assessmentState,'exploratory');
    assert.equal(feedback().hidden,true,'WHAT unauthorized feedback isolation');
  }else if(word==='which')assert.equal(foreignMounted,false);
  else assert.ok(!descendants(panel()).some(e=>e.textContent===saved),'WHY foreign feedback isolation');
  assert.deepEqual(counts(),before,word+' foreign mount has no assessment effects');
  active=null;
  const anonymousMounted=mount();
  if(word==='which')assert.equal(anonymousMounted,false,'WHICH assessment needs a Session; anonymous head practice has its own suite');
  else{
    assert.equal(anonymousMounted,true,word+' free study without NICK');
    const prior=receipts.length,priorEvidence=evidenceCalls.length;
    response()();
    assert.equal(receipts.length,prior);assert.equal(evidenceCalls.length,priorEvidence);
    assert.ok(!descendants(panel()).some(e=>(e.textContent||'').includes('GREEN PASS')));
  }
}
for(const [path,label] of files){
  const code=fs.readFileSync(path,'utf8'),word=label.toLowerCase();
  for(const language of ['en','es','pt'])exercise(code,word,language);
  const shared=code.replace("decision.assessmentScope.key+'|'","'shared'+'|'");
  assert.notEqual(shared,code,'scope mutation applied');
  assert.throws(()=>exercise(shared,word,'en'),e=>e.code==='ERR_ASSERTION'&&e.message.includes('identity isolation'),label+' rejects a noncanonical shared feedback scope');
  if(word==='what'){
    const unguarded=code.replace('var feedbackKey=authorized&&','var feedbackKey=decision&&');
    assert.notEqual(unguarded,code,'authorization mutation applied');
    assert.throws(()=>exercise(unguarded,word,'en'),e=>e.code==='ERR_ASSERTION'&&e.message.includes('WHAT unauthorized feedback isolation'),'WHAT rejects removal of authorized');
  }
}
console.log('PASS — 9 production-presenter scenarios (WHAT/WHY/WHICH × EN/ES/PT), 4 in-memory mutants rejected; remount, identity, language, Session and context isolation; no replay or anonymous assessment authority.');
