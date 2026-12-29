import assert from 'node:assert/strict';
import test from 'node:test';
import { STORAGE_KEY, cleanState, emptyState, load, parseImport, save } from '../src/core/state.js';

function fakeStorage() {
  const map = new Map();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
}

test('nothing is saved without consent, and withdrawing it removes the data', () => {
  const storage = fakeStorage();
  const state = emptyState();
  save(state, storage);
  assert.equal(storage.map.size, 0);
  save({ ...state, remember: true }, storage);
  assert.ok(storage.map.has(STORAGE_KEY));
  save({ ...state, remember: false }, storage);
  assert.equal(storage.map.size, 0);
});

test('saved state survives a round trip', () => {
  const storage = fakeStorage();
  const state = {
    ...emptyState(), remember: true, screen: 'plan', safety: 'no', focus: ['needs'], values: ['calm'],
    answers: { 'needs-1': 2 }, log: { 'needs-notice': { status: 'done', note: 'ok' } },
    checkins: [{ date: '2026-12-29', fit: 'more', note: '' }],
  };
  save(state, storage);
  assert.deepEqual(load(storage), state);
});

test('unknown and malformed values are dropped', () => {
  const clean = cleanState({
    version: 1, screen: 'admin', pace: 'toString', safety: 'maybe', focus: ['needs', 'x'], values: 'calm',
    answers: { 'needs-1': 9, evil: 1 }, log: { 'needs-notice': { status: 'won', note: 5 }, evil: {} },
    checkins: [null, { date: 'today', fit: 'more' }],
  });
  assert.deepEqual(clean, { ...emptyState(), focus: ['needs'] });
});

test('a plan without focus falls back to the choice', () => {
  assert.equal(cleanState({ version: 1, screen: 'plan' }).screen, 'choose');
});

test('broken or blocked storage does not crash the app', () => {
  assert.deepEqual(load({ getItem: () => '{broken' }), emptyState());
  assert.deepEqual(load(null), emptyState());
  assert.equal(save({ ...emptyState(), remember: true }, null), false);
});

test('import rejects foreign files', () => {
  assert.throws(() => parseImport('not json'));
  assert.throws(() => parseImport('{"version":99}'));
  assert.throws(() => parseImport('[]'));
});
