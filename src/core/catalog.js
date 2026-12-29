// Structure only. All wording lives in src/content/<language>.js.

export const PATTERNS = ['approval', 'boundaries', 'expectations', 'conflict', 'needs'];

export const STATEMENTS = PATTERNS.flatMap((pattern) =>
  [1, 2, 3].map((n) => ({ id: `${pattern}-${n}`, pattern })),
);

export const VALUES = ['honesty', 'closeness', 'respect', 'calm', 'courage', 'independence'];

// Steps per week.
export const PACES = { gentle: 1, steady: 2 };

// Order matters: observing comes before acting.
// `withOthers` marks steps that change behaviour towards another person.
export const STAGES = [
  { id: 'notice', withOthers: false },
  { id: 'understand', withOthers: false },
  { id: 'prepare', withOthers: false },
  { id: 'try', withOthers: true },
];

export const EXERCISES = PATTERNS.flatMap((pattern) =>
  STAGES.map(({ id: stage, withOthers }) => ({
    id: `${pattern}-${stage}`,
    pattern,
    stage,
    withOthers,
  })),
);

export const MAX_FOCUS = 2;
export const MAX_VALUES = 2;
