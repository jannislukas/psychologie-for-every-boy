import {
  EXERCISES, MAX_FOCUS, MAX_VALUES, PACES, PATTERNS, STATEMENTS, VALUES,
} from './catalog.js';

export const STORAGE_KEY = 'psychologie-for-every-boy';
export const STATE_VERSION = 1;
const MAX_NOTE = 4000;
const MAX_CHECKINS = 200;

export function emptyState() {
  return {
    version: STATE_VERSION,
    screen: 'start',
    remember: false,
    answers: {},
    safety: null,
    focus: [],
    values: [],
    pace: 'gentle',
    log: {},
    checkins: [],
  };
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const pick = (list, allowed, max) =>
  Array.isArray(list) ? [...new Set(list)].filter((x) => allowed.includes(x)).slice(0, max) : [];
const text = (value) => (typeof value === 'string' ? value.slice(0, MAX_NOTE) : '');

// Stored and imported data is untrusted: keep only what we know.
export function cleanState(input) {
  const state = emptyState();
  if (!isObject(input) || input.version !== STATE_VERSION) return state;

  if (['start', 'reflect', 'choose', 'plan'].includes(input.screen)) state.screen = input.screen;
  state.remember = input.remember === true;
  if (['yes', 'no', 'unsure'].includes(input.safety)) state.safety = input.safety;
  if (Object.hasOwn(PACES, input.pace)) state.pace = input.pace;
  state.focus = pick(input.focus, PATTERNS, MAX_FOCUS);
  state.values = pick(input.values, VALUES, MAX_VALUES);

  if (isObject(input.answers)) {
    for (const { id } of STATEMENTS) {
      if ([0, 1, 2].includes(input.answers[id])) state.answers[id] = input.answers[id];
    }
  }
  if (isObject(input.log)) {
    for (const { id } of EXERCISES) {
      const entry = input.log[id];
      if (!isObject(entry)) continue;
      const status = ['done', 'skipped'].includes(entry.status) ? entry.status : null;
      const note = text(entry.note);
      if (status || note) state.log[id] = { status, note };
    }
  }
  if (Array.isArray(input.checkins)) {
    state.checkins = input.checkins
      .filter((c) => isObject(c) && /^\d{4}-\d{2}-\d{2}$/.test(c.date)
        && ['less', 'same', 'more'].includes(c.fit))
      .map((c) => ({ date: c.date, fit: c.fit, note: text(c.note) }))
      .slice(-MAX_CHECKINS);
  }
  if (state.screen === 'plan' && state.focus.length === 0) state.screen = 'choose';
  return state;
}

export function parseImport(json) {
  const data = JSON.parse(json);
  if (!isObject(data) || data.version !== STATE_VERSION) throw new Error('unknown format');
  return cleanState(data);
}

// Saving is opt-in. Without it nothing is written, and earlier data is removed.
export function save(state, storage) {
  try {
    if (state.remember) storage.setItem(STORAGE_KEY, JSON.stringify(state));
    else storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function load(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? cleanState(JSON.parse(raw)) : emptyState();
  } catch {
    return emptyState();
  }
}
