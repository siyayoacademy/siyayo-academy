const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const seeds=require('../data/learning/experience-seeds.json').items,Scope=require('../js/adaptive-assessment-scope');
const Definition=require('../js/adaptive-dependency-head-probe-definition'),Presenter=require('../js/adaptive-dependency-head-probe-presenter'),Result=require('../js/adaptive-dependency-head-probe-result'),Wire=require('../js/adaptive-dependency-head-probe-browser-wire');
for(const language of ['en','es','pt'])for(const word of ['what','which'])for(const foreign of [false,true]){
 let learnerId='learner A',currentLanguage=language,currentWord=word,session=foreign?{decision:{skill:word==='what'?'what.use.object-question':'which.use.determiner',experienceId:seeds[0].id,assessmentScope:Scope.create({learnerId:'learner A',skill:word==='what'?'what.use.object-question':'which.use.determiner',language:language==='en'?'es':'en',originExperienceId:seeds[0].id})}}:null,calls=0;
 const original=JSON.stringify(session),panel={hidden:true,dataset:{}},feedback={hidden:true,dataset:{}},surface={hidden:true,dataset:{}},container={innerHTML:'',addEventListener(type,fn){this.click=fn;}};
 const ledger={hidden:true,innerHTML:'',dataset:{}};
 const document={querySelector(){return null;},getElementById(id){return {patitaInteractionLedger:ledger,dependencyHeadProbePanel:panel,dependencyHeadProbeFeedback:feedback,dependencyHeadProbeOptions:container,learnerTrailSurface:surface}[id];}};
 const runtime={activeExperienceId(){return seeds[0].id;},activeLanguage(){return currentLanguage;},activeQuestionWord(){return currentWord;}};
 const identity={getId(){return learnerId;}};
 const timers=[];
 const sandbox={setTimeout(fn){timers.push(fn);},document,AdaptiveAssessmentScope:Scope,AdaptiveDependencyHeadProbeDefinition:Definition,AdaptiveDependencyHeadProbePresenter:Presenter,AdaptiveDependencyHeadProbeResult:Result,SIYAYOAdaptiveDependencyHeadProbeBrowserWire:Wire,SIYAYOVerbExplorerLearnerIdentitySource:identity,SIYAYOVerbExplorerExperienceRuntime:runtime};
 const values=new Map(),tabs=new Map();
 sandbox.localStorage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
 sandbox.sessionStorage={getItem:k=>tabs.get(k)||null,setItem:(k,v)=>tabs.set(k,v)};
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync('js/verb-explorer-patita-interaction-trail.js','utf8'),sandbox);
 const patita=sandbox.SIYAYOPatitaInteractionTrail;vm.runInContext(fs.readFileSync('js/verb-explorer-learner-event.js','utf8'),sandbox);vm.runInContext(fs.readFileSync('js/verb-explorer-dependency-head-probe-live.js','utf8'),sandbox);
 const live=sandbox.SIYAYOVerbExplorerDependencyHeadProbeLive,q=seeds[0].thinkingMind.find(q=>q.questionWord===word),meta=q.dependencyHeadProbe||seeds[0].dependencyHeadProbe,structure=require('../data/learning/dependencies/'+meta.structureIds[language]+'.json');
 const options={document,experience:seeds[0],structure,language,questionWord:word,questionWordLabel:q.questionWordLabel[language],metadata:{...meta,alternativeTokenIds:meta.alternativeTokenIdsByLanguage?.[language]||meta.alternativeTokenIds},identitySource:identity,runtime,coordinator:{snapshot(){return {session};},submitObservedAttempt(){calls++;}},evidenceBridge:{fromResult(){calls++;}},allowObservationalPractice:true};
 assert.equal(live.mount(options),true);assert.equal(panel.dataset.assessmentState,'identified-observation');
 const click=id=>{container.click({target:{closest(){return {dataset:{dependencyHeadProbeSelect:id}};}}});while(timers.length)timers.shift()();},correct=word==='what'?'cook':'cheese';
 assert.ok(options.metadata.alternativeTokenIds.includes(correct),'independently audited canonical head is offered');
 const incorrect=options.metadata.alternativeTokenIds.filter(id=>id!==correct);
 assert.ok(incorrect.length>0);
 click(correct);assert.equal(feedback.dataset.result,'pass');click(correct);
 for(const id of incorrect){click(id);assert.equal(feedback.dataset.result,'fail',word+'/'+language+'/'+id);}
 const count=2+incorrect.length;
 const beforeRestore=live.getPracticeTrace().length;
 assert.equal(live.mount(options),true);assert.equal(feedback.dataset.result,'fail');assert.equal(live.getPracticeTrace().length,beforeRestore);
 const trace=live.getPracticeTrace();assert.equal(trace.length,count);assert.notEqual(trace[0].occurrenceId,trace[1].occurrenceId);assert.ok(trace.every(r=>r.learnerId===learnerId&&r.language===language&&r.questionWord===word&&r.evidenceProduced===false&&r.greenPass===false));assert.equal(calls,0);assert.equal(JSON.stringify(session),original);
 // Production observation-only trail projection retains empty canonical authority.
 vm.runInContext(fs.readFileSync('js/verb-explorer-learner-trail-surface.js','utf8'),sandbox);
 const empty={profileSource:{getProfile(){return null;}},skillSource:{getSkill(){return null;},getDefinition(){return null;}},labelView:{project(){return null;}},trailView:{project(){}},sequenceView:{project(){}},positionView:{resolve(){}},markerAuthority:{resolve(){}},stateBridge:{getState(){}},document,language};
 assert.equal(sandbox.SIYAYOVerbExplorerLearnerTrailSurface.refresh(empty),true);assert.equal(surface.dataset.state,'UNOBSERVED');assert.equal(surface.dataset.marker,'EMPTY_DOT');assert.equal(surface.dataset.observationState,undefined,'no profile must not acquire an assessment observation marker');
 assert.ok(!surface.innerHTML.includes('free-diagnostic'));assert.ok(!surface.innerHTML.includes('3/3'));
 const observations=patita.getVisibleRecords();
 assert.equal(observations.length,count,'real PATITA ledger retains every diagnostic');
 assert.ok(observations.every(r=>r.learnerId===learnerId&&r.language===language&&r.questionWord===word&&
   r.evidenceProduced===false&&r.assessmentCredit===false&&r.greenPass===false));
 assert.equal(ledger.hidden,false);
 assert.ok(ledger.innerHTML.includes('patita-replay-summary'),'observations remain visible in the dedicated ledger');
 const skill=word==='what'?'what.use.object-question':'which.use.determiner';
 const assessmentView={...empty,profileSource:{getProfile(){return {id:learnerId};}},skillSource:{getSkill(){return skill;},getDefinition(){return {id:skill};}},labelView:{project(){return {skill,form:q.questionWordLabel[language]};}},trailView:{project(){return {counts:{}};}},sequenceView:{project(){return {segments:[]};}},positionView:{resolve(){return {visited:false,currentExperienceId:seeds[0].id,segmentIndex:-1};}},markerAuthority:{resolve(){return {state:'UNOBSERVED',marker:'EMPTY_DOT',confirmedExperiences:0};}},stateBridge:{getState(){return {currentExperienceId:seeds[0].id};}}};
 assert.equal(sandbox.SIYAYOVerbExplorerLearnerTrailSurface.refresh(assessmentView),true);
 assert.ok(surface.innerHTML.includes({en:'ASSESSMENT NOT YET OBSERVED',es:'EVALUACIÓN AÚN NO OBSERVADA',pt:'AVALIAÇÃO AINDA NÃO OBSERVADA'}[language]));
 assert.ok(surface.innerHTML.includes('free-diagnostic'));assert.equal(surface.dataset.marker,'EMPTY_DOT');
 learnerId='learner B';click(correct);assert.equal(live.getPracticeTrace().length,count);
 patita.refresh();assert.equal(patita.getVisibleRecords().length,0);assert.equal(ledger.hidden,true,'another identity cannot see prior observations');
 assert.equal(sandbox.SIYAYOVerbExplorerLearnerTrailSurface.refresh(empty),true,'empty read-only presentation may remain available');
 assert.equal(surface.dataset.state,'UNOBSERVED');assert.equal(surface.dataset.observationState,undefined);
 assert.equal(calls,0);
 learnerId='learner A';patita.refresh();assert.equal(patita.getVisibleRecords().length,count,'explicit identity return restores only its observations');currentLanguage='xx';click(correct);currentLanguage=language;currentWord='where';click(correct);currentWord=word;session={decision:{}};click(correct);assert.equal(live.getPracticeTrace().length,count);assert.equal(calls,0);
 assert.equal(patita.getVisibleRecords().length,count,'stale events never append ledger rows');
 const old=container.__siyayoDependencyHeadProbeBinding;live.hide(document);old.onEvent(trace[0]);assert.equal(live.getPracticeTrace().length,count);
}
console.log('PASS: identified Session WAIT and foreign-language WHAT/WHICH diagnostics EN/ES/PT; repeated/stale actions, isolated free trace and empty canonical trail.');
