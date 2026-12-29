import { EXERCISES, MAX_FOCUS, PACES, PATTERNS, STAGES } from './catalog.js';

// Steps with other people are offered only after a clear "no" to the safety
// question. "Yes", "unsure" and no answer all lead to solo steps.
export function includesStepsWithOthers(safety) {
  return safety === 'no';
}

export function buildRoadmap({ focus = [], pace = 'gentle', safety = null } = {}) {
  const chosen = [...new Set(focus)].filter((p) => PATTERNS.includes(p)).slice(0, MAX_FOCUS);
  const perWeek = PACES[pace] ?? PACES.gentle;
  const allowOthers = includesStepsWithOthers(safety);

  // Finish one stage for every focus before the next stage starts.
  const steps = STAGES.flatMap((stage) =>
    chosen.map((pattern) =>
      EXERCISES.find((e) => e.pattern === pattern && e.stage === stage.id),
    ),
  ).filter((step) => allowOthers || !step.withOthers);

  const weeks = [];
  for (let i = 0; i < steps.length; i += perWeek) {
    weeks.push({ week: weeks.length + 1, steps: steps.slice(i, i + perWeek) });
  }
  return weeks;
}

// Skipping is a valid choice, so skipped steps are counted separately and
// never shown as a failure.
export function summariseProgress(weeks, log = {}) {
  const steps = weeks.flatMap((week) => week.steps);
  const count = (status) => steps.filter((step) => log[step.id]?.status === status).length;
  const next = steps.find((step) => !log[step.id]?.status);
  return {
    total: steps.length,
    done: count('done'),
    skipped: count('skipped'),
    nextId: next?.id ?? null,
  };
}
