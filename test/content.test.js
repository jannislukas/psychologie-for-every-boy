import assert from 'node:assert/strict';
import test from 'node:test';
import { EXERCISES, PACES, PATTERNS, STAGES, STATEMENTS, VALUES } from '../src/core/catalog.js';
import de from '../src/content/de.js';
import en from '../src/content/en.js';

const sorted = (list) => [...list].sort();
const shape = (value) => {
  if (typeof value === 'string') return value.trim() ? 'text' : 'EMPTY';
  if (typeof value === 'function') return 'function';
  if (Array.isArray(value)) return value.map(shape);
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, shape(value[k])]));
};

test('both languages have the same structure and no empty text', () => {
  assert.deepEqual(shape(de), shape(en));
  assert.ok(!JSON.stringify(shape(de)).includes('EMPTY'));
});

test('content covers the whole catalogue', () => {
  const ids = (list) => sorted(list.map((x) => x.id));
  assert.deepEqual(sorted(Object.keys(de.statements)), ids(STATEMENTS));
  assert.deepEqual(sorted(Object.keys(de.exercises)), ids(EXERCISES));
  assert.deepEqual(sorted(Object.keys(de.methods)), ids(STAGES));
  assert.deepEqual(sorted(Object.keys(de.patterns)), sorted(PATTERNS));
  assert.deepEqual(sorted(Object.keys(de.values)), sorted(VALUES));
  assert.deepEqual(sorted(Object.keys(de.ui.paces)), sorted(Object.keys(PACES)));
});

test('both languages offer the same help contacts', () => {
  assert.deepEqual(de.help.map((x) => x.href), en.help.map((x) => x.href));
});
