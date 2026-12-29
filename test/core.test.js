import assert from 'node:assert/strict';
import test from 'node:test';
import { EXERCISES, PATTERNS, STATEMENTS } from '../src/core/catalog.js';
import { summarisePatterns } from '../src/core/patterns.js';
import { buildRoadmap, summariseProgress } from '../src/core/roadmap.js';

const steps = (options) => buildRoadmap(options).flatMap((w) => w.steps);
const answerAll = (pattern, value) => Object.fromEntries(
  STATEMENTS.filter((s) => s.pattern === pattern).map((s) => [s.id, value]));

test('the strongest pattern comes first', () => {
  const result = summarisePatterns({ ...answerAll('approval', 1), ...answerAll('conflict', 2) });
  assert.deepEqual(result.slice(0, 2), [
    { pattern: 'conflict', level: 'often' },
    { pattern: 'approval', level: 'sometimes' },
  ]);
});

test('fewer than two answers do not describe a pattern', () => {
  const result = summarisePatterns({ 'needs-1': 2 });
  assert.ok(result.every((r) => r.level === 'unknown'));
  assert.equal(result.length, PATTERNS.length);
});

test('the summary exposes no score', () => {
  for (const entry of summarisePatterns(answerAll('needs', 2))) {
    assert.deepEqual(Object.keys(entry).sort(), ['level', 'pattern']);
  }
});

test('steps with other people need a clear "no" to the safety question', () => {
  for (const safety of ['yes', 'unsure', null, undefined, 'anything']) {
    const plan = steps({ focus: ['boundaries', 'conflict'], safety });
    assert.equal(plan.length, 6);
    assert.ok(plan.every((s) => !s.withOthers), `safety: ${safety}`);
  }
  assert.ok(steps({ focus: ['boundaries'], safety: 'no' }).some((s) => s.withOthers));
});

test('observation comes before action', () => {
  const plan = steps({ focus: ['needs', 'approval'], safety: 'no' }).map((s) => s.stage);
  assert.deepEqual(plan, ['notice', 'notice', 'understand', 'understand', 'prepare', 'prepare', 'try', 'try']);
});

test('pace changes the number of weeks, not the steps', () => {
  const base = { focus: ['needs', 'approval'], safety: 'no' };
  assert.equal(buildRoadmap({ ...base, pace: 'gentle' }).length, 8);
  assert.equal(buildRoadmap({ ...base, pace: 'steady' }).length, 4);
  assert.deepEqual(steps({ ...base, pace: 'gentle' }), steps({ ...base, pace: 'steady' }));
});

test('focus is limited, unique and known', () => {
  const plan = steps({ focus: ['needs', 'needs', 'bogus', 'approval', 'conflict'], safety: 'no' });
  assert.deepEqual([...new Set(plan.map((s) => s.pattern))], ['needs', 'approval']);
  assert.deepEqual(buildRoadmap({ focus: [] }), []);
});

test('skipped steps are neither done nor next', () => {
  const weeks = buildRoadmap({ focus: ['needs'], safety: 'no' });
  const log = { 'needs-notice': { status: 'done' }, 'needs-understand': { status: 'skipped' } };
  assert.deepEqual(summariseProgress(weeks, log), { total: 4, done: 1, skipped: 1, nextId: 'needs-prepare' });
});

test('every pattern has one exercise per stage', () => {
  for (const pattern of PATTERNS) {
    assert.equal(EXERCISES.filter((e) => e.pattern === pattern).length, 4);
  }
});
