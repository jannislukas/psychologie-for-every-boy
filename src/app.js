import de from './content/de.js';
import en from './content/en.js';
import { MAX_FOCUS, MAX_VALUES, PACES, STATEMENTS, VALUES } from './core/catalog.js';
import { summarisePatterns } from './core/patterns.js';
import { buildRoadmap, includesStepsWithOthers, summariseProgress } from './core/roadmap.js';
import { emptyState, load, parseImport, save } from './core/state.js';

const languages = { de, en };
const root = document.querySelector('#app');
const dialog = document.querySelector('#help-dialog');

// Reading window.localStorage itself can throw when storage is blocked.
const storage = (() => {
  try { return window.localStorage; } catch { return null; }
})();

let lang = navigator.language?.toLowerCase().startsWith('de') ? 'de' : 'en';
let state = load(storage);
let saveFailed = false;
let checkinDraft = { fit: null, note: '' };
const t = () => languages[lang];

// Text is always set as text, never as HTML, so notes cannot inject markup.
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

function persist() {
  const ok = save(state, storage);
  saveFailed = state.remember && !ok;
  const box = document.querySelector('#save-error');
  if (box) box.textContent = saveFailed ? t().ui.saveFailed : '';
}

function go(screen) {
  state.screen = screen;
  persist();
  render();
  window.scrollTo(0, 0);
  root.focus({ preventScroll: true });
}

function choice({ type, name, checked, disabled = false, onchange }, ...label) {
  return h('label', { className: 'choice' },
    h('input', { type, name, checked, disabled, onchange }), h('span', {}, ...label));
}

function rememberChoice() {
  const { ui } = t();
  return h('div', {},
    h('div', { className: 'options' }, choice({
      type: 'checkbox', name: 'remember', checked: state.remember,
      onchange: (e) => { state.remember = e.target.checked; persist(); },
    }, ui.remember)),
    h('p', { className: 'soft small' }, ui.rememberHint));
}

const screens = {
  start() {
    const { ui } = t();
    const error = h('div', { role: 'alert' });
    const target = state.focus.length ? 'plan' : 'reflect';
    const started = state.focus.length > 0 || Object.keys(state.answers).length > 0;
    return [
      h('h1', {}, ui.startTitle),
      h('p', { className: 'lead' }, ui.startLead),
      h('p', { className: 'soft' }, ui.startLimits),
      rememberChoice(),
      h('div', { className: 'actions' },
        h('button', { type: 'button', className: 'primary', onclick: () => go(target) }, started ? ui.resume : ui.begin),
        h('label', { className: 'file' }, ui.import, h('input', {
          type: 'file', accept: 'application/json,.json',
          onchange: async (e) => {
            try {
              const remember = state.remember;
              // The choice to save belongs to this device, not to the file.
              state = { ...parseImport(await e.target.files[0].text()), remember };
              go(state.focus.length ? 'plan' : 'reflect');
            } catch { error.textContent = ui.importFailed; }
          },
        }))),
      error,
    ];
  },

  reflect() {
    const { ui, statements } = t();
    return [
      h('h1', {}, ui.reflectTitle),
      h('p', { className: 'lead' }, ui.reflectLead),
      STATEMENTS.map(({ id }) => h('fieldset', { className: 'statement' },
        h('legend', {}, statements[id]),
        h('div', { className: 'options' }, ui.answers.map((label, value) => choice({
          type: 'radio', name: id, checked: state.answers[id] === value,
          onchange: () => { state.answers[id] = value; persist(); },
        }, label))))),
      h('h2', {}, ui.safetyTitle),
      h('fieldset', {},
        h('legend', {}, ui.safetyQuestion),
        h('div', { className: 'options' }, ['no', 'yes', 'unsure'].map((value) => choice({
          type: 'radio', name: 'safety', checked: state.safety === value,
          onchange: () => { state.safety = value; persist(); },
        }, ui.safetyAnswers[value])))),
      h('p', { className: 'soft small' }, ui.safetyWhy),
      h('div', { className: 'actions' },
        h('button', { type: 'button', className: 'primary', onclick: () => go('choose') }, ui.toChoose),
        h('button', { type: 'button', className: 'quiet', onclick: () => go('start') }, ui.back)),
    ];
  },

  choose() {
    const { ui, patterns, values } = t();
    const error = h('div', { role: 'alert' });

    // Checkbox group with an upper limit. It updates in place to keep focus.
    const limited = (key, max, items) => {
      const boxes = items.map(({ id, label }) => choice({
        type: 'checkbox', name: key, checked: state[key].includes(id),
        onchange: (e) => {
          state[key] = e.target.checked ? [...state[key], id] : state[key].filter((x) => x !== id);
          error.textContent = '';
          persist();
          sync();
        },
      }, ...label));
      const sync = () => boxes.forEach((box) => {
        const input = box.querySelector('input');
        input.disabled = !input.checked && state[key].length >= max;
      });
      sync();
      return boxes;
    };

    return [
      h('h1', {}, ui.chooseTitle),
      h('p', { className: 'lead' }, ui.chooseLead),
      h('fieldset', {},
        h('legend', {}, h('h2', {}, ui.focusTitle)),
        h('p', { className: 'soft' }, ui.focusHint),
        h('div', { className: 'stack' }, limited('focus', MAX_FOCUS,
          summarisePatterns(state.answers).map(({ pattern, level }) => ({
            id: pattern,
            label: [h('strong', {}, patterns[pattern].name), h('br'), patterns[pattern].text,
              h('br'), h('span', { className: 'soft small' }, ui.levels[level])],
          }))))),
      h('fieldset', {},
        h('legend', {}, h('h2', {}, ui.valuesTitle)),
        h('p', { className: 'soft' }, ui.valuesHint),
        h('div', { className: 'options' }, limited('values', MAX_VALUES,
          VALUES.map((id) => ({ id, label: [values[id]] }))))),
      h('fieldset', {},
        h('legend', {}, h('h2', {}, ui.paceTitle)),
        h('div', { className: 'options' }, Object.keys(PACES).map((pace) => choice({
          type: 'radio', name: 'pace', checked: state.pace === pace,
          onchange: () => { state.pace = pace; persist(); },
        }, ui.paces[pace])))),
      error,
      h('div', { className: 'actions' },
        h('button', {
          type: 'button', className: 'primary',
          onclick: () => { if (state.focus.length) go('plan'); else error.textContent = ui.needFocus; },
        }, ui.toPlan),
        h('button', { type: 'button', className: 'quiet', onclick: () => go('reflect') }, ui.back)),
    ];
  },

  plan() {
    const { ui, values } = t();
    const weeks = buildRoadmap(state);
    const progress = summariseProgress(weeks, state.log);
    const label = ui.progress(progress);
    return [
      h('h1', {}, ui.planTitle),
      state.values.length > 0 && h('p', { className: 'values' }, `${ui.planValues}: `,
        state.values.flatMap((id) => [h('b', {}, values[id]), ' '])),
      !includesStepsWithOthers(state.safety) && h('div', { className: 'notice' },
        h('p', {}, ui.soloNotice),
        h('button', { type: 'button', className: 'danger', onclick: openHelp }, ui.help)),
      h('p', { className: 'soft' }, label),
      h('progress', { max: progress.total, value: progress.done, 'aria-label': label }),
      weeks.map(({ week, steps }) => h('section', { className: 'week' },
        h('h2', {}, ui.week(week)), steps.map((step) => stepCard(step, progress.nextId)))),
      checkin(),
      h('h2', {}, ui.dataTitle),
      rememberChoice(),
      h('div', { className: 'actions' },
        h('button', { type: 'button', onclick: () => go('choose') }, ui.change),
        h('button', { type: 'button', onclick: () => go('reflect') }, ui.changeAnswers),
        h('button', { type: 'button', onclick: exportData }, ui.export),
        h('button', { type: 'button', className: 'danger', onclick: deleteAll }, ui.delete)),
    ];
  },
};

function stepCard(step, nextId) {
  const { ui, exercises, methods, patterns } = t();
  const { title, task } = exercises[step.id];
  const entry = () => state.log[step.id] ?? { status: null, note: '' };
  const status = entry().status;
  const set = (value) => {
    state.log[step.id] = { ...entry(), status: value };
    persist();
    render();
    document.getElementById(step.id)?.querySelector('.actions button')?.focus();
  };
  const button = (text, value, className = '') =>
    h('button', { type: 'button', className, onclick: () => set(value) }, text);

  return h('article', {
    id: step.id,
    className: `step${step.id === nextId ? ' next' : ''}${status ? ' closed' : ''}`,
  },
  h('div', { className: 'soft small' }, `${ui.stages[step.stage]} · ${patterns[step.pattern].name}`),
  h('h3', {}, title),
  h('p', {}, task),
  h('details', {}, h('summary', {}, ui.why), h('p', {}, methods[step.stage])),
  h('label', { className: 'block' }, ui.note, h('textarea', {
    value: entry().note, maxLength: 4000,
    oninput: (e) => { state.log[step.id] = { ...entry(), note: e.target.value }; persist(); },
  })),
  h('div', { className: 'actions' }, status
    ? [button(ui.reopen, null), h('span', { className: 'soft' }, status === 'done' ? ui.done : ui.skippedLabel)]
    : [button(ui.done, 'done', 'primary'), button(ui.skip, 'skipped', 'quiet')]));
}

function localDate() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function checkin() {
  const { ui } = t();
  const error = h('div', { role: 'alert' });
  return h('section', { id: 'checkin' },
    h('h2', {}, ui.checkinTitle),
    h('fieldset', {},
      h('legend', {}, ui.checkinQuestion),
      h('div', { className: 'options' }, ['less', 'same', 'more'].map((fit) => choice({
        type: 'radio', name: 'fit', checked: checkinDraft.fit === fit,
        onchange: () => { checkinDraft.fit = fit; error.textContent = ''; },
      }, ui.fit[fit])))),
    h('label', { className: 'block' }, ui.checkinNote, h('textarea', {
      value: checkinDraft.note, maxLength: 4000,
      oninput: (e) => { checkinDraft.note = e.target.value; },
    })),
    error,
    h('div', { className: 'actions' }, h('button', {
      type: 'button',
      onclick: () => {
        if (!checkinDraft.fit) { error.textContent = ui.checkinEmpty; return; }
        state.checkins.push({ date: localDate(), ...checkinDraft });
        checkinDraft = { fit: null, note: '' };
        persist();
        render();
        document.querySelector('#checkin button')?.focus();
      },
    }, ui.checkinSave)),
    h('ul', { className: 'entries' }, [...state.checkins].reverse().map((c) => {
      const date = new Date(`${c.date}T12:00:00`).toLocaleDateString(lang);
      return h('li', {}, h('strong', {}, `${date}: ${ui.fit[c.fit]}`), c.note && `\n${c.note}`);
    })));
}

function exportData() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  h('a', { href: url, download: `psychologie-export-${localDate()}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function deleteAll() {
  if (!window.confirm(t().ui.deleteConfirm)) return;
  state = emptyState();
  checkinDraft = { fit: null, note: '' };
  go('start');
}

function openHelp() {
  const { ui, help } = t();
  dialog.replaceChildren(
    h('h2', { id: 'help-title' }, ui.helpTitle),
    h('p', {}, ui.helpLead),
    h('ul', {}, help.map((entry) => h('li', {}, entry.name, h('br'),
      h('a', { href: entry.href, rel: 'noreferrer' }, entry.contact)))),
    h('button', { type: 'button', className: 'primary', onclick: () => dialog.close() }, ui.helpClose),
  );
  dialog.showModal();
}

function render() {
  document.documentElement.lang = lang;
  const other = lang === 'de' ? 'en' : 'de';
  const toggle = document.querySelector('#language');
  toggle.textContent = languages[other].ui.lang;
  toggle.lang = other;
  document.querySelector('#help').textContent = t().ui.help;
  const content = screens[state.screen]().flat(Infinity).filter(Boolean);
  root.replaceChildren(
    h('div', { id: 'save-error', role: 'alert' }, saveFailed ? t().ui.saveFailed : ''), ...content);
}

document.querySelector('#help').addEventListener('click', openHelp);
document.querySelector('#language').addEventListener('click', () => {
  lang = lang === 'de' ? 'en' : 'de';
  render();
});

render();
