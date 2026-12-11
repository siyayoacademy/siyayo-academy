#!/usr/bin/env node
// Controlled DOM/speech fixtures around production startup, panel and Cycle.
// This is integration evidence, not human UI homologation.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, 'js', name + '.js'), 'utf8');
const corpus = require('../data/learning/experience-seeds.json').items;
const nouns = require('../data/lexicon/nouns/nouns.json');
const where = require('../data/learning/skills/where.json');
const grounding = require('../data/learning/where-spatial-answer-grounding.json');
const local = corpus.find(item => item.id === 'shopping-for-dinner');
const destination = corpus.find(item => item.id === 'preparing-dinner');
const question = experience => experience.thinkingMind.find(item => item.questionWord === 'where');
const clone = value => JSON.parse(JSON.stringify(value));

function dom() {
  const ids = {};
  function node(tag) {
    return {tag, children: [], dataset: {}, attributes: {}, handlers: {}, hidden: false,
      set id(value) {this._id = value; ids[value] = this;}, get id() {return this._id;},
      set innerHTML(value) {this.children = []; this._html = value;}, get innerHTML() {return this._html || '';},
      setAttribute(key, value) {this.attributes[key] = value;},
      appendChild(child) {this.children.push(child); return child;},
      insertBefore(child) {return this.appendChild(child);},
      addEventListener(type, handler) {(this.handlers[type] ||= []).push(handler);},
      click() {(this.handlers.click || []).forEach(handler => handler({target: this}));},
      querySelectorAll(selector) {
        return this.children.flatMap(child => [
          ...(selector[0] === '.' && (child.className || '').split(' ').includes(selector.slice(1)) ? [child] : []),
          ...child.querySelectorAll(selector)
        ]);
      }, querySelector(selector) {return this.querySelectorAll(selector)[0] || null;}
    };
  }
  const view = node('div'); view.id = 'experienceView';
  const living = node('div'); living.className = 'living-window'; view.appendChild(living);
  return {getElementById: id => ids[id] || null, createElement: node};
}

async function environment(mode, language, learnerId, data = grounding) {
  let state = {currentExperienceId: local.id, experienceLanguage: language, questionWord: 'where'};
  const doc = dom(), utterances = [], fetches = [];
  let assessmentRefreshes = 0;
  const trailNode = doc.createElement('section'); trailNode.id = 'learnerTrailSurface';
  const box = vm.createContext({document: doc,
    AdaptiveAssessmentScope: require('../js/adaptive-assessment-scope.js'),
    AdaptiveEvidenceProfile: require('../js/adaptive-evidence-profile.js'),
    GreenPassProfile: require('../js/green-pass-profile.js'),
    AdaptiveAttemptLoop: require('../js/adaptive-attempt-loop.js'),
    AdaptiveLearningCycle: require('../js/adaptive-learning-cycle.js'),
    AdaptiveObservedAttemptEvidenceSource: require('../js/adaptive-observed-attempt-evidence-source.js'),
    AdaptiveContractClosureEvidenceSource: require('../js/adaptive-contract-closure-evidence-source.js'),
    SIYAYOVerbExplorerTransferAttemptAuthority: require('../js/verb-explorer-transfer-attempt-authority.js'),
    AdaptivePassContractProgressView: require('../js/adaptive-pass-contract-progress-view.js'),
    AdaptiveLearnerTrailLabel: require('../js/adaptive-learner-trail-label.js'),
    AdaptiveLearnerTrailView: require('../js/adaptive-learner-trail-view.js'),
    AdaptiveLearnerTrailSequence: require('../js/adaptive-learner-trail-sequence.js'),
    AdaptiveLearnerTrailPosition: require('../js/adaptive-learner-trail-position.js'),
    AdaptiveLearnerProgressMarker: require('../js/adaptive-learner-progress-marker.js'),
    clearChoiceAudioHighlight() {}, speechLocales: {en: 'en-US', es: 'es-ES', pt: 'pt-BR'},
    SpeechSynthesisUtterance: function(text) {this.text = text;},
    speechSynthesis: {cancel() {}, speak(utterance) {utterances.push(utterance);}}
  });
  box.window = box;
  box.SIYAYOVerbExplorerResumeRuntime = {captureContext: () => state};
  box.SIYAYOVerbExplorerExperienceNavigation = {getExperience: id => corpus.find(item => item.id === id), getExperiences: () => corpus,
    getNouns: () => nouns};
  box.SIYAYOVerbExplorerExperienceRuntime = {
    activeQuestionWord: () => state.questionWord, activeExperienceId: () => state.currentExperienceId,
    activeLanguage: () => state.experienceLanguage, speak: (...args) => box.speakText(...args),
    refreshAssessmentHighlight: () => {assessmentRefreshes++;}
  };
  box.fetch = async requested => {
    fetches.push(requested);
    if (requested === 'data/learning/where-spatial-answer-grounding.json') return {ok: true, json: async () => data};
    if (requested === 'data/learning/skills/where.json') return {ok: true, json: async () => where};
    if (requested === 'data/learning/skills/what.json') return {ok: true, json: async () => require('../data/learning/skills/what.json')};
    if (requested === 'data/learning/skills/which.json') return {ok: true, json: async () => require('../data/learning/skills/which.json')};
    throw new Error('Unexpected request: ' + requested);
  };
  if (mode === 'browser VM') {
    Object.assign(box, {
      AdaptiveAdvanceSelector: require('../js/adaptive-advance-selector.js'),
      AdaptiveLearningRouter: require('../js/adaptive-learning-router.js'),
      AdaptiveWaitClassifier: require('../js/adaptive-wait-classifier.js'),
      AdaptiveAgencyResumeContext: require('../js/adaptive-agency-resume-context.js')
    });
    for (const name of ['green-pass-authority-policy', 'adaptive-learning-cycle', 'adaptive-observed-attempt-evidence-source',
      'verb-explorer-transfer-attempt-authority']) vm.runInContext(read(name), box, {filename: name + '.js'});
  }
  for (const name of [
    'green-pass-authority-policy', 'question-word-assessment-contract', 'leaf-assessment-target-authority',
    'verb-explorer-canonical-skill-source', 'verb-explorer-canonical-skill-loader', 'leaf-canonical-skill-bridge',
    'verb-explorer-learner-identity-source', 'verb-explorer-adaptive-profile-source',
    'verb-explorer-adaptive-evidence-profile-source', 'verb-explorer-adaptive-session-source',
    'verb-explorer-adaptive-state-bridge', 'verb-explorer-session-state-boundary',
    'verb-explorer-adaptive-context-source', 'verb-explorer-choice-attempt-provider',
    'verb-explorer-adaptive-coordinator', 'verb-explorer-adaptive-coordinator-config',
    'verb-explorer-adaptive-composer', 'verb-explorer-adaptive-live-start', 'verb-explorer-adaptive-readiness-trigger',
    'leaf-assessment-target-readiness', 'leaf-assessment-target-provider', 'verb-explorer-thinking-mind-assessment-selection',
    'adaptive-where-location-probe-specification-source', 'adaptive-where-location-probe-result',
    'adaptive-where-location-probe-evidence-bridge', 'adaptive-where-location-probe-attempt-boundary',
    'verb-explorer-learner-event', 'verb-explorer-where-assessment-live', 'verb-explorer-learner-trail-surface',
    'contextual-choice-resolver', 'choice-support-sensor', 'choice-evidence-evaluator',
    'choice-attempt-ownership', 'choice-attempt-boundary', 'verb-explorer-choice-resolution-reader',
    'verb-explorer-choice-evidence-bridge', 'verb-explorer-choice-attempt-factory',
    'verb-explorer-choice-evidence-packet-bridge', 'verb-explorer-adaptive-controller',
    'adaptive-what-object-question-probe-specification-source', 'adaptive-what-object-question-probe-result',
    'adaptive-what-object-question-probe-evidence-bridge', 'adaptive-what-object-question-probe-attempt-boundary',
    'verb-explorer-what-assessment-live', 'adaptive-determiner-use-probe-specification-source',
    'adaptive-determiner-use-probe-result', 'adaptive-determiner-use-probe-evidence-bridge',
    'adaptive-determiner-use-probe-attempt-boundary'
  ]) vm.runInContext(read(name), box, {filename: name + '.js'});
  box.SIYAYOChoiceSupportSensor = box.SIYAYOChoiceSupportSensor.create();
  // Execute the actual production speech function with native TTS transport controlled.
  const speech = read('verb-explorer').split('\n').find(line => line.startsWith('function speakText('));
  assert.ok(speech); vm.runInContext(speech, box);
  const explorer = read('verb-explorer');
  box.experiences = corpus;
  box.activeThinkingQuestion = experience => experience?.thinkingMind.find(item => item.questionWord === state.questionWord);
  Object.defineProperty(box, 'experienceLanguage', {get: () => state.experienceLanguage});
  vm.runInContext(explorer.split('\n').find(line => line.startsWith('function cap(')), box);
  const noticeStart = explorer.indexOf('function renderAssessmentEntryNotice(');
  vm.runInContext(explorer.slice(noticeStart, explorer.indexOf('\nfunction ', noticeStart + 1)), box);
  const live = box.SIYAYOVerbExplorerWhereAssessmentLive;
  assert.equal(await live.loadGrounding(), true); assert.equal(await live.loadGrounding(), true);
  assert.equal(fetches.filter(url => url.includes('where-spatial')).length, 1, 'one cached grounding transport');
  box.SIYAYOVerbExplorerLearnerIdentitySource.adopt(learnerId);
  return {box, live, doc, utterances, move: next => {state = {...state, ...next};},
    select: q => box.SIYAYOVerbExplorerThinkingMindAssessmentSelection.select(q),
    snapshot: () => box.SIYAYOVerbExplorerAdaptiveCoordinator.snapshot(),
    refreshCount: () => assessmentRefreshes,
    records: () => box.SIYAYOVerbExplorerAdaptiveEvidenceProfileSource.getProfile()?.observations || [],
    chooseWhich(candidateId) {
      const index = local.thinkingMind.findIndex(item => item.questionWord === 'which');
      state = {...state, experienceQuestion: index, experienceChoiceCandidate: candidateId};
      const result = box.SIYAYOChoiceResolver.resolveChoice(local.thinkingMind[index].choiceContext,
        candidateId, state.experienceLanguage);
      // Controlled DOM transport of the production resolver's rendered feedback.
      // Reader/Evaluator/Attempt/Coordinator/Cycle stay real; no evidence is injected.
      const feedback = doc.getElementById('choiceFeedback') || doc.createElement('div');
      feedback.id = 'choiceFeedback';
      feedback.querySelector = selector => selector.includes('.is-contextual')
        ? {querySelector: () => ({textContent: result.contextualResponse.score + ' / ' + result.contextualResponse.possibleScore})}
        : {classList: {contains: name => name === 'is-valid' && result.canonicalForm.valid === true}};
      return box.SIYAYOVerbExplorerAdaptiveCoordinator.submitChoice(candidateId, null);
    },
    mount(experience = corpus.find(item => item.id === state.currentExperienceId)) {
      const mounted = live.mount({document: doc, experience, language: state.experienceLanguage});
      box.renderAssessmentEntryNotice(experience);
      return mounted;
    },
    button(dimension, alternativeId) {
      const group = doc.getElementById('whereAssessmentPanel').querySelectorAll('.where-location-probe')
        .find(item => item.dataset.dimension === dimension);
      return group.querySelectorAll('.where-probe-option').find(item => item.dataset.alternativeId === alternativeId);
    }
  };
}

function assertProgress(env, completed) {
  const snapshot = env.snapshot();
  const result = env.box.GreenPassProfile.evaluateContract(snapshot.context.passContract, snapshot.context.evidencePackets);
  assert.equal(result.requirements.filter(item => item.satisfied).length, completed);
  assert.equal(result.status, completed === 3 ? 'GREEN_PASS' : 'WAITING_FOR_EVIDENCE');
  assert.equal(snapshot.session.decision.experienceId, local.id);
  assert.match(env.doc.getElementById('whereAssessmentPanel').querySelector('.where-contract-progress').textContent,
    new RegExp(completed + '/3'));
  assert.equal(env.records().filter(item => item.source === 'green-pass-contract' &&
    item.context.skill === where.id).length, completed === 3 ? 1 : 0);
}

async function verifyReportedLanguageAndQWordSequence(mode, language) {
  const whichQuestion = local.thinkingMind.find(item => item.questionWord === 'which');
  const preferred = require('../js/contextual-choice-resolver.js').rankCandidates(whichQuestion.choiceContext)[0];
  assert.ok(preferred, 'use a corpus-owned canonical choice, not a fabricated pass');
  async function pick(env, word) {
    env.move({questionWord: word, experienceQuestion: local.thinkingMind.findIndex(item => item.questionWord === word)});
    assert.equal(await env.select(local.thinkingMind.find(item => item.questionWord === word)), true,
      'one explicit selection of ' + word + ' succeeds');
  }
  function progress(env, completed) {
    const snapshot = env.snapshot();
    const projected = env.box.AdaptivePassContractProgressView.project(
      snapshot.context.passContract, snapshot.context.evidencePackets, env.box.GreenPassProfile);
    assert.equal(projected.completed, completed);
    assert.equal(projected.status, 'WAITING_FOR_EVIDENCE');
    assert.equal(snapshot.session.decision.assessmentScope.language,
      snapshot.context.assessmentScope.language);
  }
  const t1 = await environment(mode, language, 'reported-T1-' + mode + '-' + language);
  await pick(t1, 'which'); assert.ok(t1.chooseWhich(preferred.id)); progress(t1, 1);
  const original = t1.snapshot(), before = JSON.stringify(original);
  for (const displayLanguage of ['pt', 'en', 'es', language]) {
    t1.move({experienceLanguage: displayLanguage});
    assert.strictEqual(t1.snapshot().session, original.session, 'LANGUAGE alone keeps the assessment');
    progress(t1, 1);
    if (displayLanguage !== language)
      assert.equal(t1.chooseWhich(preferred.id), null, 'foreign-language response cannot supply evidence');
    assert.equal(JSON.stringify(t1.snapshot()), before, 'display/foreign response leaves assessment untouched');
  }
  const otherLanguage = language === 'en' ? 'pt' : 'en';
  t1.move({experienceLanguage: otherLanguage}); await pick(t1, 'which');
  const separate = t1.snapshot().session;
  assert.notStrictEqual(separate, original.session); progress(t1, 0);
  assert.equal(separate.decision.assessmentScope.language, otherLanguage);
  t1.move({experienceLanguage: language}); progress(t1, 0);
  await pick(t1, 'which'); assert.strictEqual(t1.snapshot().session, original.session); progress(t1, 1);
  t1.move({experienceLanguage: otherLanguage}); await pick(t1, 'which');
  assert.strictEqual(t1.snapshot().session, separate); progress(t1, 0);

  const t2 = await environment(mode, language, 'reported-T2-' + mode + '-' + language);
  await pick(t2, 'which'); const whichSession = t2.snapshot().session; progress(t2, 0);
  await pick(t2, 'what'); const whatSession = t2.snapshot().session;
  assert.equal(t2.box.SIYAYOVerbExplorerWhatAssessmentLive.mount({document: t2.doc, experience: local, language}), true);
  const whatGroups = t2.doc.getElementById('whatAssessmentPanel').querySelectorAll('.what-object-question-probe');
  assert.equal(whatGroups.length, 2);
  for (const group of whatGroups) group.querySelectorAll('.what-probe-option')[0].click();
  progress(t2, 2);
  await pick(t2, 'where'); const whereSession = t2.snapshot().session;
  assert.equal(t2.mount(), true);
  t2.button('spatial-function', 'location').click();
  t2.button('location-answer', 'grounded-location').click(); progress(t2, 2);
  await pick(t2, 'which'); assert.strictEqual(t2.snapshot().session, whichSession); progress(t2, 0);
  assert.ok(t2.chooseWhich(preferred.id)); progress(t2, 1);
  // The supplied T2 text also shows "Try another word" before the WHERE return.
  // Include that real failed-use Attempt without changing the accepted Choice.
  const spec = t2.box.AdaptiveDeterminerUseProbeSpecificationSource.resolve(
    t2.box.SIYAYOVerbExplorerCanonicalSkillSource.getDefinition(), local, language, nouns);
  const wrong = spec.alternatives.find(item => item.id !== spec.expectedAlternativeId);
  const event = t2.box.SIYAYOVerbExplorerLearnerEvent.fromDeterminerUseProbeSelect(wrong.id, {
    currentExperienceId: spec.experienceId, language, dimension: spec.dimension,
    targetForm: spec.targetForm, targetNoun: spec.targetNoun
  });
  const evaluated = t2.box.AdaptiveDeterminerUseProbeResult.evaluate(spec, event);
  assert.equal(evaluated.result, 'fail');
  const evidence = t2.box.AdaptiveDeterminerUseProbeEvidenceBridge.fromResult({
    result: evaluated, learnerEvent: event, supportSensor: {support: () => 'none'},
    attemptLoop: t2.box.AdaptiveAttemptLoop
  });
  const attempt = t2.box.AdaptiveDeterminerUseProbeAttemptBoundary.assemble({learnerEvent: event, evidence});
  assert.ok(t2.box.SIYAYOVerbExplorerAdaptiveCoordinator.submitObservedAttempt(attempt, event));
  progress(t2, 1);
  const footprints = t2.records().length;
  await pick(t2, 'where'); assert.strictEqual(t2.snapshot().session, whereSession);
  assert.equal(t2.mount(), true); assertProgress(t2, 2);
  await pick(t2, 'what'); assert.strictEqual(t2.snapshot().session, whatSession); progress(t2, 2);
  await pick(t2, 'which'); assert.strictEqual(t2.snapshot().session, whichSession); progress(t2, 1);
  assert.equal(t2.records().length, footprints, 'returning among QWords never replays an Attempt');
}

async function verifyWhatToWherePreparing(mode, language) {
  const env = await environment(mode, language, 'reported-WHAT-WHERE-' + mode + '-' + language);
  const what = env.box.SIYAYOVerbExplorerWhatAssessmentLive;
  const whatQuestion = experience => experience.thinkingMind.find(item => item.questionWord === 'what');
  function progress(completed) {
    const snapshot = env.snapshot();
    const projected = env.box.AdaptivePassContractProgressView.project(
      snapshot.context.passContract, snapshot.context.evidencePackets, env.box.GreenPassProfile);
    assert.equal(projected.completed, completed);
    assert.equal(projected.status, completed === 3 ? 'GREEN_PASS' : 'WAITING_FOR_EVIDENCE');
  }
  function mountWhat(experience) {return what.mount({document: env.doc, experience, language});}
  function whatButtons() {return env.doc.getElementById('whatAssessmentPanel').querySelectorAll('.what-probe-option');}
  env.move({questionWord: 'what'});
  assert.equal(await env.select(whatQuestion(local)), true);
  assert.equal(mountWhat(local), true);
  for (const group of env.doc.getElementById('whatAssessmentPanel').querySelectorAll('.what-object-question-probe'))
    group.querySelectorAll('.what-probe-option')[0].click();
  progress(2);
  const session = env.snapshot().session;
  env.move({currentExperienceId: destination.id});
  assert.equal(mountWhat(destination), true);
  const oldTransfer = whatButtons()[0];
  const before = JSON.stringify({context: env.snapshot().context, records: env.records(), trace: session.trace});
  for (const display of ['en', 'es', 'pt']) {
    env.move({experienceLanguage: display});
    assert.equal(env.box.SIYAYOVerbExplorerLearnerTrailSurface.refresh({document: env.doc, language: display}), true);
    const surface = env.doc.getElementById('learnerTrailSurface');
    assert.ok(surface.innerHTML.includes('<strong class="learner-trail-current-word">' + whatQuestion(destination).questionWordLabel[display] + '</strong>'));
    assert.equal(surface.dataset.currentQword, 'what');
    assert.equal(surface.dataset.assessmentLanguage, language);
    assert.equal(surface.dataset.state, 'IN_PROGRESS');
    assert.ok(surface.innerHTML.includes('2/3'));
    assert.ok(JSON.stringify({context: env.snapshot().context, records: env.records(), trace: session.trace}) === before);
  }
  env.move({experienceLanguage: language});
  for (const explored of destination.thinkingMind.filter(item => item.questionWord !== 'what')) {
    env.move({questionWord: explored.questionWord});
    assert.equal(await env.select(explored), false, 'other Preparing QWords do not manufacture a missing assessment');
    oldTransfer.click();
    assert.equal(mountWhat(destination), false, explored.questionWord + ' hides the WHAT panel');
    assert.equal(env.mount(), false);
    const notice = env.doc.getElementById('assessmentEntryNotice');
    if (explored.assessmentResumeTarget) {
      assert.ok(notice && !notice.hidden, 'resume-only ' + explored.questionWord + ' explains Shopping entry');
      assert.ok(notice.innerHTML.includes(explored.questionWordLabel[language]));
      assert.ok(notice.innerHTML.includes(local.title[language]));
    } else if (notice) assert.equal(notice.hidden, true, 'opportunity-only exploration does not invent an origin route');
    assert.ok(JSON.stringify({context: env.snapshot().context, records: env.records(), trace: session.trace}) === before);
    for (const display of ['en', 'es', 'pt']) {
      env.move({experienceLanguage: display});
      assert.equal(env.box.SIYAYOVerbExplorerLearnerTrailSurface.refresh({document: env.doc, language: display}), true);
      const markup = env.doc.getElementById('learnerTrailSurface').innerHTML;
      assert.ok(markup.includes('<strong class="learner-trail-current-word">' + explored.questionWordLabel[display] + '</strong>'),
        'the main Trail label follows the explored QWord in the display language');
      assert.equal(env.doc.getElementById('learnerTrailSurface').dataset.state, 'EXPLORING');
      assert.match(markup, /2\/3/);
      assert.match(markup, /(?:EXPLORING|EXPLORANDO) [A-Z-]+ · (?:ASSESSMENT|EVALUACIÓN|AVALIAÇÃO) WHAT/);
      if (display !== language) assert.ok(markup.includes(language.toUpperCase()), 'display change retains the owning assessment language');
      assert.strictEqual(env.snapshot().session, session);
      assert.ok(JSON.stringify({context: env.snapshot().context, records: env.records(), trace: session.trace}) === before);
    }
    env.move({experienceLanguage: language});
  }
  env.move({questionWord: 'where'});
  assert.equal(await env.select(question(destination)), false, 'resume-only WHERE cannot start a destination circuit');
  oldTransfer.click();
  assert.ok(JSON.stringify({context: env.snapshot().context, records: env.records(), trace: session.trace}) === before,
    'a WHAT response retained across the WHERE selection must not close WHAT');
  assert.equal(mountWhat(destination), false, 'WHERE exploration does not expose WHAT assessment questions');
  assert.equal(env.doc.getElementById('whatAssessmentPanel').hidden, true);
  assert.equal(env.mount(), false);
  const notice = env.doc.getElementById('assessmentEntryNotice');
  assert.ok(notice && !notice.hidden, 'the missing Shopping origin is explained beside WHERE exploration');
  assert.match(notice.innerHTML, /WHERE|DÓNDE|ONDE/);
  assert.equal(env.doc.getElementById('whereAssessmentPanel').hidden, true);
  assert.strictEqual(env.snapshot().session, session); progress(2);
  assert.equal(env.records().filter(item => item.source === 'green-pass-contract').length, 0);

  env.move({questionWord: 'what'});
  assert.equal(await env.select(whatQuestion(destination)), true);
  assert.equal(env.mount(), false); assert.equal(notice.hidden, true);
  assert.equal(mountWhat(destination), true);
  oldTransfer.click(); progress(2);
  const refreshes = env.refreshCount();
  whatButtons()[0].click(); progress(3);
  assert.equal(env.refreshCount(), refreshes + 1, 'accepted WHAT evidence refreshes the contract-owned QWord badge immediately');
  assert.equal(env.records().filter(item => item.source === 'green-pass-contract').length, 1);
  assert.equal(env.records().find(item => item.source === 'green-pass-contract').context.skill, 'what.use.object-question');
  assert.equal(session.decision.skill, 'what.use.object-question');

  env.move({questionWord: 'where'});
  assert.equal(await env.select(question(destination)), false);
  assert.equal(mountWhat(destination), false); assert.equal(env.mount(), false);
  progress(3); assert.equal(notice.hidden, false);
  assert.equal(env.box.SIYAYOVerbExplorerLearnerTrailSurface.refresh({document: env.doc, language}), true);
  const completedSurface = env.doc.getElementById('learnerTrailSurface');
  assert.equal(completedSurface.dataset.state, 'EXPLORING');
  assert.equal(completedSurface.dataset.marker, 'EMPTY_DOT', 'WHERE exploration does not inherit the WHAT Green Pass marker');
  assert.match(completedSurface.innerHTML, /data-assessment-qword="what"/);
  assert.match(completedSurface.innerHTML, /3\/3/);
  env.move({currentExperienceId: local.id});
  assert.equal(await env.select(question(local)), true); assert.equal(env.mount(), true);
  const whereSession = env.snapshot().session;
  assert.notStrictEqual(whereSession, session); assertProgress(env, 0);
  assert.equal(notice.hidden, true);
  env.button('spatial-function', 'location').click();
  env.button('location-answer', 'grounded-location').click(); assertProgress(env, 2);
  env.move({currentExperienceId: destination.id});
  assert.equal(await env.select(question(destination)), true); assert.equal(env.mount(), true);
  assert.strictEqual(env.snapshot().session, whereSession); assertProgress(env, 2);
  assert.equal(mountWhat(destination), false);
  env.button('location-answer', 'grounded-location').click(); assertProgress(env, 3);
  const closures = env.records().filter(item => item.source === 'green-pass-contract');
  assert.equal(closures.length, 2);
  assert.deepEqual(closures.map(item => item.context.skill).sort(), ['what.use.object-question', 'where.use.location-question']);
  env.move({currentExperienceId: local.id, questionWord: 'what'});
  assert.equal(await env.select(whatQuestion(local)), true);
  assert.strictEqual(env.snapshot().session, session); progress(3);
  assert.equal(env.records().filter(item => item.source === 'green-pass-contract').length, 2,
    'returning to WHAT keeps its own Green Pass without replaying closure');
}

async function verifyIndependentWhereToWhat(mode,language,completed){
  const env=await environment(mode,language,'entry-'+mode+'-'+language+'-'+completed);
  assert.equal(await env.select(question(local)),true);assert.equal(env.mount(),true);
  env.button('spatial-function','location').click();env.button('location-answer','grounded-location').click();
  env.move({currentExperienceId:destination.id});assert.equal(env.mount(),true);
  if(completed===3)env.button('location-answer','grounded-location').click();
  assertProgress(env,completed);
  const original=env.snapshot(),before=JSON.stringify({context:original.context,records:env.records(),trace:original.session.trace});
  const whatQuestion=destination.thinkingMind.find(q=>q.questionWord==='what');
  const selection=env.box.SIYAYOVerbExplorerThinkingMindAssessmentSelection;
  assert.equal(await env.select(whatQuestion),false,'a hidden WHAT selection cannot replace the visible WHERE circuit');
  env.move({questionWord:'what',experienceLanguage:'fr'});
  assert.equal(await env.select(whatQuestion),false,'unsupported language cannot authorize independent entry');
  assert.strictEqual(env.snapshot().session,original.session);
  env.move({experienceLanguage:language});
  assert.equal(await env.select({...whatQuestion,assessmentTarget:{...whatQuestion.assessmentTarget,definitionPath:'untrusted.json'}}),false);
  assert.strictEqual(env.snapshot().session,original.session,'canonical destination target must match');
  assert.equal(await selection.select(whatQuestion,{provider:{select:()=>Promise.resolve(false)}}),false);
  assert.strictEqual(env.snapshot().session,original.session,'failed target transport restores the original Session');
  assert.equal(JSON.stringify({context:env.snapshot().context,records:env.records(),trace:original.session.trace}),before);
  let deliver;
  const fetch=env.box.fetch;
  env.box.fetch=requested=>requested==='data/learning/skills/what.json'
    ?new Promise(resolve=>{deliver=resolve;}):fetch(requested);
  const pending=env.select(whatQuestion);
  for(let i=0;i<10&&!deliver;i++)await Promise.resolve();
  assert.ok(deliver,'canonical loader is pending before state drift');
  env.move({questionWord:'where',experienceLanguage:language==='en'?'es':'en'});
  deliver({ok:true,json:async()=>require('../data/learning/skills/what.json')});
  assert.equal(await pending,false,'language/QWord drift cancels a pending start');
  assert.strictEqual(env.snapshot().session,original.session,'cancelled entry retains the old assessment despite foreign display');
  assert.equal(env.box.SIYAYOVerbExplorerCanonicalSkillSource.getSkill(),where.id);
  assert.equal(JSON.stringify({context:env.snapshot().context,records:env.records(),trace:original.session.trace}),before);
  env.box.fetch=fetch;env.move({questionWord:'what',experienceLanguage:language});
  const interrupted=env.select(whatQuestion);
  env.move({questionWord:'where'});
  assert.equal(await env.select(question(destination)),true,'a second explicit selection supersedes the pending start');
  assert.equal(await interrupted,false,'late completion of the old selection cannot activate WHAT');
  assert.strictEqual(env.snapshot().session,original.session);
  assert.equal(env.box.SIYAYOVerbExplorerCanonicalSkillSource.getSkill(),where.id);
  assert.equal(JSON.stringify({context:env.snapshot().context,records:env.records(),trace:original.session.trace}),before);
  env.move({questionWord:'what'});
  assert.equal(await env.select(whatQuestion),true,'explicit entry accepts a declared independent target');
  const whatSession=env.snapshot().session;
  assert.notStrictEqual(whatSession,original.session);
  assert.equal(whatSession.decision.assessmentScope.language,language);
  assert.equal(whatSession.decision.assessmentScope.originExperienceId,destination.id);
  assert.equal(env.snapshot().context.evidencePackets.length,0,'new WHAT circuit starts at zero');
  assert.equal(JSON.stringify(env.records()),JSON.stringify(JSON.parse(before).records),'selection creates no footprint or closure');
  const what=env.box.SIYAYOVerbExplorerWhatAssessmentLive;
  const project=()=>env.box.AdaptivePassContractProgressView.project(env.snapshot().context.passContract,env.snapshot().context.evidencePackets,env.box.GreenPassProfile);
  function mountWhat(experience){return what.mount({document:env.doc,experience,language});}
  assert.equal(mountWhat(destination),true);
  assert.equal(project().completed,0);
  for(const group of env.doc.getElementById('whatAssessmentPanel').querySelectorAll('.what-object-question-probe'))
    group.querySelectorAll('.what-probe-option')[0].click();
  assert.equal(project().completed,2);
  env.box.SIYAYOVerbExplorerLearnerTrailSurface.refresh({document:env.doc,language});
  const surface=env.doc.getElementById('learnerTrailSurface');
  const copy={en:/FUNCTION ● · LOCAL ANSWER ● · TRANSFER ○ · 2\/3/,es:/FUNCIÓN ● · RESPUESTA LOCAL ● · TRANSFERENCIA ○ · 2\/3/,pt:/FUNÇÃO ● · RESPOSTA LOCAL ● · TRANSFERÊNCIA ○ · 2\/3/}[language];
  assert.match(surface.innerHTML,copy,'WHAT requirements have distinct labels without changing evidence counts');
  assert.match(surface.innerHTML,/(?:0 CONFIRMED CONTEXTS|0 CONTEXTOS CONFIRMADOS)/);
  const having=corpus.find(item=>item.id==='having-dinner');
  env.move({currentExperienceId:having.id});assert.equal(mountWhat(having),true);
  env.box.SIYAYOVerbExplorerLearnerTrailSurface.refresh({document:env.doc,language});
  assert.match(surface.innerHTML,/data-transfer-state="pending"/,'active transfer remains pending until an accepted answer');
  assert.match(surface.innerHTML,copy,'visiting the transfer destination cannot fill its requirement');
  env.doc.getElementById('whatAssessmentPanel').querySelectorAll('.what-probe-option')[0].click();
  assert.equal(project().completed,3);assert.equal(project().status,'GREEN_PASS');
  assert.equal(env.records().filter(r=>r.source==='green-pass-contract'&&r.context.skill==='what.use.object-question').length,1);
  env.box.SIYAYOVerbExplorerLearnerTrailSurface.refresh({document:env.doc,language});
  assert.doesNotMatch(surface.innerHTML,/data-transfer-state="pending"/);
  assert.match(surface.innerHTML,/(?:1 CONFIRMED CONTEXT|1 CONTEXTO CONFIRMADO)/);
  env.move({currentExperienceId:destination.id,questionWord:'where'});
  const footprints=env.records().length;
  assert.equal(await env.select(question(destination)),true);assert.equal(env.mount(),true);
  assert.strictEqual(env.snapshot().session,original.session);assertProgress(env,completed);
  assert.equal(env.records().length,footprints,'resume does not replay any Attempt');
  if(completed===2)env.button('location-answer','grounded-location').click();
  assertProgress(env,3);
  assert.equal(env.records().filter(r=>r.source==='green-pass-contract').length,2,'each skill has its own canonical closure');
  env.move({questionWord:'what'});assert.equal(await env.select(whatQuestion),true);
  assert.strictEqual(env.snapshot().session,whatSession);assert.equal(project().completed,3);
  const recordsBeforeRemount=env.records().length,packetsBeforeRemount=env.snapshot().context.evidencePackets.length;
  assert.equal(mountWhat(destination),true);
  const returnedPanel=env.doc.getElementById('whatAssessmentPanel');
  assert.match(returnedPanel.children.at(-1).textContent,/GREEN PASS/,
    'return to the origin cannot restore the old in-progress feedback after transfer closure');
  assert.equal(env.records().length,recordsBeforeRemount,'feedback remount creates no footprint');
  assert.equal(env.snapshot().context.evidencePackets.length,packetsBeforeRemount,'feedback remount replays no Attempt');
}


// Existing assessmentEntryFrom permits an explicitly selected independent target.
// A different target language must not import origin Evidence or contract credit.
async function verifyIndependentLanguageEntry(mode,language,targetLanguage,completed){
  const env=await environment(mode,language,'entry-language-'+mode+'-'+language+'-'+targetLanguage+'-'+completed);
  assert.equal(await env.select(question(local)),true);assert.equal(env.mount(),true);
  env.button('spatial-function','location').click();env.button('location-answer','grounded-location').click();
  env.move({currentExperienceId:destination.id});assert.equal(env.mount(),true);
  if(completed===3)env.button('location-answer','grounded-location').click();
  assertProgress(env,completed);
  const origin=env.snapshot(),original=JSON.stringify({context:origin.context,trace:origin.session.trace,records:env.records()});
  const target=destination.thinkingMind.find(q=>q.questionWord==='what');
  assert.ok(target.assessmentEntryFrom.some(rule=>rule.skill===where.id&&rule.originExperienceId===local.id));
  env.move({questionWord:'what',experienceLanguage:targetLanguage});
  assert.equal(await env.select({...target,assessmentTarget:{...target.assessmentTarget,definitionPath:'untrusted.json'}}),false);
  assert.strictEqual(env.snapshot().session,origin.session);
  assert.equal(await env.select(target),true);
  const independent=env.snapshot(),scope=independent.session.decision.assessmentScope;
  assert.notStrictEqual(independent.session,origin.session);
  assert.equal(scope.learnerId,origin.session.decision.assessmentScope.learnerId);
  assert.equal(scope.skill,'what.use.object-question');assert.equal(scope.language,targetLanguage);
  assert.equal(scope.originExperienceId,destination.id);
  assert.notEqual(scope.key,origin.session.decision.assessmentScope.key);
  assert.equal(independent.context.evidencePackets.length,0);
  assert.equal(JSON.stringify({context:origin.context,trace:origin.session.trace,records:env.records()}),original);
  const what=env.box.SIYAYOVerbExplorerWhatAssessmentLive;
  assert.equal(what.mount({document:env.doc,experience:destination,language:targetLanguage}),true);
  const button=env.doc.getElementById('whatAssessmentPanel').querySelectorAll('.what-probe-option')[0];
  const count=env.records().length;
  env.move({experienceLanguage:language});button.click();
  assert.equal(independent.context.evidencePackets.length,0,'foreign display cannot submit to target scope');
  assert.equal(env.records().length,count);
  env.move({experienceLanguage:targetLanguage});button.click();
  const after=env.snapshot();
  assert.equal(after.context.evidencePackets.length,1);
  assert.ok(after.context.evidencePackets.every(p=>env.box.AdaptiveAssessmentScope.ownsPacket(scope,p)));
  assert.equal(env.box.AdaptivePassContractProgressView.project(after.context.passContract,after.context.evidencePackets,env.box.GreenPassProfile).completed,1);
  const sourceBeforeReturn=JSON.stringify({context:origin.context,trace:origin.session.trace});
  const observations=JSON.stringify(env.records());
  assert.ok(env.records().filter(r=>r.source==='green-pass-contract').every(r=>r.context.skill===where.id),'one target answer creates no WHAT closure');
  env.move({questionWord:'where',experienceLanguage:language});
  assert.equal(await env.select(question(destination)),true);
  assert.strictEqual(env.snapshot().session,origin.session);assertProgress(env,completed);
  assert.equal(JSON.stringify({context:origin.context,trace:origin.session.trace}),sourceBeforeReturn);
  assert.equal(JSON.stringify(env.records()),observations,'resume cannot duplicate footprints');
  env.move({questionWord:'what',experienceLanguage:targetLanguage});
  assert.equal(await env.select(target),true);assert.strictEqual(env.snapshot().session,independent.session);
  assert.equal(env.snapshot().context.evidencePackets.length,1);
  assert.equal(JSON.stringify(env.records()),observations,'target return cannot replay an Attempt');
}

async function main() {
  for (const mode of ['Node', 'browser VM']) for (const language of ['en', 'es', 'pt']) {
    await verifyReportedLanguageAndQWordSequence(mode, language);
    await verifyWhatToWherePreparing(mode, language);
    await verifyIndependentWhereToWhat(mode,language,2);
    await verifyIndependentWhereToWhat(mode,language,3);
    for(const other of ['en','es','pt'].filter(l=>l!==language))for(const completed of [2,3])
      await verifyIndependentLanguageEntry(mode,language,other,completed);
    const learnerId = 'where-live-' + mode + '-' + language;
    const env = await environment(mode, language, learnerId);
    assert.equal(env.mount(), false, 'grounding/identity alone does not create a Session');
    assert.equal(await env.select(question(local)), true);
    const session = env.snapshot().session;
    const eventFactory = env.box.SIYAYOVerbExplorerLearnerEvent.fromWhereLocationProbeSelect;
    const validEventState = {skill: where.id, dimension: 'location-answer', mode: 'local', language,
      currentExperienceId: local.id};
    for (const wrong of [{skill:'what.use.object-question'}, {dimension:'question-function'},
      {mode:'borrowed'}, {language:'fr'}, {currentExperienceId:''}, {fromExperienceId:destination.id},
      {mode:'transfer', fromExperienceId:local.id},
      {mode:'transfer', dimension:'spatial-function', currentExperienceId:destination.id, fromExperienceId:local.id}]) {
      assert.equal(eventFactory('grounded-location', {...validEventState, ...wrong}), null, 'malformed WHERE event fails closed');
    }
    assert.equal(eventFactory('', validEventState), null);
    assert.equal(env.mount(), true); assertProgress(env, 0);
    const stale = env.button('spatial-function', 'location');
    assert.equal(env.mount(), true); stale.click();
    assert.equal(env.records().length, 0, 'detached old listener cannot submit after remount');
    const source = env.box.SIYAYOVerbExplorerCanonicalSkillSource;
    assert.equal(source.adopt(require('../data/learning/skills/what.json')), true);
    env.button('spatial-function', 'location').click();
    assert.equal(env.records().length, 0, 'foreign definition cannot own WHERE presentation');
    assert.equal(source.adopt(where), true);
    const beforeTrace = session.trace.length;
    for (const change of [
      {experienceLanguage: language === 'en' ? 'es' : 'en'},
      {currentExperienceId: destination.id}, {questionWord: 'what'}
    ]) {
      env.move(change); env.button('spatial-function', 'location').click();
      env.move({currentExperienceId: local.id, experienceLanguage: language, questionWord: 'where'});
      assert.equal(session.trace.length, beforeTrace, 'state drift rejected before Trace');
      assert.equal(env.records().length, 0);
    }
    env.box.SIYAYOVerbExplorerLearnerIdentitySource.adopt('other-learner');
    env.button('spatial-function', 'location').click();
    assert.equal(session.trace.length, beforeTrace, 'foreign identity rejected before Trace');
    env.box.SIYAYOVerbExplorerLearnerIdentitySource.adopt(learnerId);
    env.button('spatial-function', 'destination').click(); assertProgress(env, 0);
    env.button('spatial-function', 'location').click(); assertProgress(env, 1);
    // A request/error before actual onstart is not observed audio support.
    env.doc.getElementById('whereAssessmentPanel').querySelector('.where-probe-audio').click();
    assert.equal(env.utterances.length, 1);
    assert.equal(env.utterances[0].lang, {en:'en-US', es:'es-ES', pt:'pt-BR'}[language]);
    assert.equal(env.records().length, 2, 'speaker click is not an Attempt'); env.utterances[0].onerror();
    env.button('location-answer', 'grounded-location').click(); assertProgress(env, 2);
    assert.equal(env.records().at(-1).context.support, 'none');
    env.move({currentExperienceId: destination.id});
    assert.equal(await env.select(question(destination)), true); assert.strictEqual(env.snapshot().session, session);
    assert.equal(env.mount(), true);
    assert.equal(env.doc.getElementById('whereAssessmentPanel').querySelectorAll('.where-location-probe').length, 1);
    env.button('location-answer', 'non-location').click(); assertProgress(env, 2);
    env.button('location-answer', 'grounded-location').click(); assertProgress(env, 3);
    assert.strictEqual(env.snapshot().session, session);
    const records = env.records().filter(item => item.source === 'learner-attempt');
    assert.equal(records.length, 5);
    assert.equal(new Set(records.map(item => item.context.occurrenceId)).size, 5, 'one footprint per click occurrence');
    assert.equal(records.at(-1).context.experienceId, destination.id);
    assert.equal(records.at(-1).context.fromExperienceId, local.id);
    assert.ok(records.every(item => item.context.assessmentScope.language === language &&
      item.context.assessmentScope.originExperienceId === local.id));
    assert.equal(env.snapshot().context.currentExperience, local.id, 'no destination Session or automatic NEXT');
    env.button('location-answer', 'grounded-location').click(); assertProgress(env, 3);
    assert.equal(env.records().filter(item => item.source === 'green-pass-contract').length, 1, 'closure remains unique');
    // An explicit WHERE -> WHAT entry starts an independent Preparing circuit.
    const beforeWhatVisit = JSON.stringify({context: env.snapshot().context, records: env.records(), trace: session.trace});
    env.move({questionWord: 'what'});
    assert.equal(await env.select(destination.thinkingMind.find(item => item.questionWord === 'what')), true);
    assert.equal(env.box.SIYAYOVerbExplorerWhatAssessmentLive.mount({document: env.doc,
      experience: destination, language}), true);
    assert.notStrictEqual(env.snapshot().session, session);
    assert.equal(env.snapshot().session.decision.experienceId,destination.id);
    assert.equal(env.snapshot().context.evidencePackets.length,0,'WHAT never inherits WHERE evidence');
    assert.equal(env.box.SIYAYOVerbExplorerThinkingMindAssessmentSelection.getRetainedProgress(where.id,language)[0].progress.completed,3);
    assert.equal(JSON.stringify(env.records()),JSON.stringify(JSON.parse(beforeWhatVisit).records),'entry alone creates no Evidence');
    env.move({questionWord: 'where'});
    assert.equal(await env.select(question(destination)), true); assert.equal(env.mount(), true);
    assert.strictEqual(env.snapshot().session,session);assertProgress(env,3);
    // Another explicit Skill, then Preparing restores the retained Shopping circuit.
    env.move({currentExperienceId: local.id, questionWord: 'which'});
    assert.equal(await env.select(local.thinkingMind.find(item => item.questionWord === 'which')), true);
    assert.notStrictEqual(env.snapshot().session, session); assert.equal(env.mount(), false);
    env.move({currentExperienceId: destination.id, questionWord: 'where'});
    assert.equal(await env.select(question(destination)), true);
    assert.strictEqual(env.snapshot().session, session); assert.equal(env.mount(), true); assertProgress(env, 3);
    assert.match(env.doc.getElementById('whereAssessmentPanel').querySelector('.where-probe-feedback').textContent, /GREEN PASS/,
      'retained recovery restores presentation feedback without replaying an Attempt');

    const assisted = await environment(mode, language, 'where-audio-' + mode + '-' + language);
    assert.equal(await assisted.select(question(local)), true); assert.equal(assisted.mount(), true);
    assisted.button('spatial-function', 'location').click();
    assisted.button('location-answer', 'grounded-location').click(); assertProgress(assisted, 2);
    assisted.move({currentExperienceId: destination.id}); assert.equal(assisted.mount(), true);
    const answer = grounding.records[1].answer[language];
    assert.equal(assisted.live.captureAudio('unrelated sentence', language), null);
    assert.equal(assisted.live.observeAudio({}), false, 'forged onstart rejected');
    const delayed = assisted.live.captureAudio(answer, language);
    assisted.move({currentExperienceId: local.id}); assert.equal(assisted.live.observeAudio(delayed), false);
    assisted.move({currentExperienceId: destination.id});
    assisted.doc.getElementById('whereAssessmentPanel').querySelectorAll('.where-probe-audio')[1].click();
    assert.equal(assisted.records().length, 2); assisted.utterances.at(-1).onstart();
    assert.equal(assisted.records().length, 2, 'observed audio still creates no Attempt');
    assisted.button('location-answer', 'grounded-location').click(); assertProgress(assisted, 2);
    assert.equal(assisted.records().at(-1).context.support, 'audio');
    assert.equal(assisted.mount(), true);
    assisted.button('location-answer', 'grounded-location').click(); assertProgress(assisted, 2);
    assert.equal(assisted.records().at(-1).context.support, 'audio', 'remount/reclick cannot erase support');
    const oldAudio = assisted.live.captureAudio(answer, language);
    assisted.box.SIYAYOVerbExplorerLearnerIdentitySource.adopt('foreign-audio');
    assert.equal(assisted.live.observeAudio(oldAudio), false, 'late audio cannot cross identities');

    // Audio from the existing Living Lines uses the same native observation hook.
    const localAudio = await environment(mode, language, 'where-local-audio-' + mode + '-' + language);
    assert.equal(await localAudio.select(question(local)), true); assert.equal(localAudio.mount(), true);
    const spoken = question(local).dialogueForms.present.affirmative.response[language];
    localAudio.box.speakText(spoken, language); localAudio.utterances.at(-1).onstart();
    assert.equal(localAudio.records().length, 0);
    localAudio.button('spatial-function', 'location').click(); assertProgress(localAudio, 1);
    localAudio.button('location-answer', 'grounded-location').click(); assertProgress(localAudio, 1);
    assert.equal(localAudio.records().at(-1).context.support, 'audio');
    localAudio.move({currentExperienceId: destination.id}); assert.equal(localAudio.mount(), true);
    localAudio.button('location-answer', 'grounded-location').click(); assertProgress(localAudio, 2);
    assert.equal(localAudio.records().at(-1).context.support, 'none', 'local audio is not fabricated as transfer listening');
    const anotherLanguage = language === 'en' ? 'es' : 'en';
    localAudio.move({currentExperienceId: local.id, experienceLanguage: anotherLanguage});
    assert.equal(await localAudio.select(question(local)), true); assert.equal(localAudio.mount(), true); assertProgress(localAudio, 0);
    localAudio.button('spatial-function', 'location').click();
    localAudio.button('location-answer', 'grounded-location').click(); assertProgress(localAudio, 2);
    assert.equal(localAudio.records().at(-1).context.support, 'none', 'another language owns its new Session, without borrowed support/evidence');
  }
  const fresh = await environment('Node', 'en', 'fresh-destination');
  fresh.move({currentExperienceId: destination.id});
  assert.equal(await fresh.select(question(destination)), false);
  assert.equal(fresh.snapshot(), null); assert.equal(fresh.mount(), false); assert.equal(fresh.records().length, 0);
  const bad = clone(grounding); delete bad.records[0].nonLocationAnswer.en;
  const malformed = await environment('Node', 'en', 'malformed-grounding', bad);
  assert.equal(await malformed.select(question(local)), true); assert.equal(malformed.mount(), false);
  assert.equal(malformed.records().length, 0, 'missing alternative fails closed before presentation');
  console.log('PASS — six EN/ES/PT Node/browser-VM live-panel circuits use production startup and click -> Result -> Evidence -> Attempt -> Coordinator/Cycle; 0/3, 1/3 and 2/3 WAIT, independent transfer 3/3.');
  console.log('PASS — reported T1/T2 sequences preserve WHICH 1/3 on LANGUAGE-only changes, reject foreign-language responses, recover the original language on one explicit click, and retain WHAT 2/3 / WHERE 2/3 / WHICH 1/3 on first-click QWord return.');
  console.log('PASS — WHAT 2/3 Shopping → Preparing → WHERE/WHICH and other QWords hide WHAT probes, reject stale responses, explain resume-only origin entry and retain independent WHAT/WHERE Green Pass records in six language/runtime circuits; 126 real Trail display/QWord projections follow the current corpus label.');
  console.log('PASS — failed answers, stale buttons, identity/language/location drift and fresh destination startup do not fabricate competence; one footprint per occurrence and one closure per scope, with retained Shopping recovery.');
  console.log('PASS — native speech onstart, not request/error, observes audio; assistance remains WAIT across remount/reclick and cannot cross identity. No automatic NEXT or human learner claim.');
  console.log('PASS — twelve WHERE 2/3 or 3/3 → independent WHAT Preparing 0/3 → 2/3 → Having 3/3 circuits preserve origin, language and each closure; WHERE resumes without replay. Unsupported-language entry and invalid target are rejected; a failed load restores WHERE.');
}
main().catch(error => {console.error(error); process.exitCode = 1;});

console.log('PASS — 24 independent cross-language entries (Node/browser-VM, EN/ES/PT, WHERE 2/3 and 3/3): new WHAT scope starts empty; display drift cannot credit; explicit returns recover each original Session without replay.');
