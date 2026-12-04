#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const Ajv2020 = require('ajv/dist/2020');

const ROOT = path.resolve(__dirname, '..');
const SOURCE_PATH = path.join(ROOT, 'data/learning/experience-seeds.json');
const SCHEMA_PATH = path.join(ROOT, 'data/schemas/experience-seed.schema.json');
const VALIDATOR_PATH = path.join(ROOT, 'scripts/validate-corpus.js');
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'siyayo-3a3-'));

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function writeFixture(name, data) {
  const fixturePath = path.join(tempDir, name);
  fs.writeFileSync(fixturePath, JSON.stringify(data, null, 2) + '\n');
  return fixturePath;
}

function expectRejected(label, result, expectedText) {
  const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
  if (result.status === 0) {
    throw new Error(`${label}: invalid fixture was accepted`);
  }
  if (expectedText && !output.includes(expectedText)) {
    throw new Error(`${label}: rejected for an unexpected reason\n${output}`);
  }
  console.log(`PASS — ${label} rejected as expected.`);
}

try {
  const source = JSON.parse(fs.readFileSync(SOURCE_PATH, 'utf8'));

  const forbiddenProperty = clone(source);
  forbiddenProperty.unexpectedMetadata = true;
  // Use the same strict Draft 2020-12 validator as CI without a nested npx
  // download or platform-dependent .cmd spawning. Compilation must succeed.
  const validate = new Ajv2020({ strict: true, allErrors: true })
    .compile(JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8')));
  if (!validate(source)) throw new Error('Unmodified source must validate: '+JSON.stringify(validate.errors));
  if (validate(forbiddenProperty)) throw new Error('Schema guard accepted unexpectedMetadata');
  if (!validate.errors.some(error => error.keyword === 'additionalProperties' &&
    error.instancePath === '' && error.params.additionalProperty === 'unexpectedMetadata')) {
    throw new Error('Schema guard rejected for an unexpected reason: '+JSON.stringify(validate.errors));
  }
  console.log('PASS — Schema guard (unexpected property) rejected as expected.');

  const brokenReference = clone(source);
  const shopping = brokenReference.items.find(item => item.id === 'shopping-for-dinner');
  const which = shopping?.thinkingMind?.find(question => question.questionWord === 'which');
  if (!which?.choiceContext) throw new Error('3A.1 contextual choice seed not found');
  which.choiceContext.focusVocabulary = 'unlinked-cheese';
  const brokenReferencePath = writeFixture('broken-reference.json', brokenReference);
  const referenceResult = spawnSync(process.execPath, [VALIDATOR_PATH], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, SIYAYO_EXPERIENCE_PATH: brokenReferencePath }
  });
  expectRejected('Reference guard (unlinked focusVocabulary)', referenceResult, "is not linked by the experience");

  const brokenVerbReference = clone(source);
  const brokenVerbShopping = brokenVerbReference.items.find(item => item.id === 'shopping-for-dinner');
  const brokenVerbWhich = brokenVerbShopping?.thinkingMind?.find(question => question.questionWord === 'which');
  brokenVerbWhich.choiceContext.sentenceBridge.verbId = 'unlinked-verb';
  const brokenVerbPath = writeFixture('broken-verb-reference.json', brokenVerbReference);
  const brokenVerbResult = spawnSync(process.execPath, [VALIDATOR_PATH], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, SIYAYO_EXPERIENCE_PATH: brokenVerbPath }
  });
  expectRejected('Reference guard (unknown sentenceBridge verbId)', brokenVerbResult, "does not resolve to the verb corpus");

  console.log('PASS — negative controls reject invalid metadata and canonical references.');
} catch (error) {
  console.error(`FIX — 3A.3 negative control failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
