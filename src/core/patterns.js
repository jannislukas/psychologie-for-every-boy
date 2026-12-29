import { PATTERNS, STATEMENTS } from './catalog.js';

// Answers: 0 = rarely, 1 = sometimes, 2 = often. Skipped statements are absent.
//
// This is a sorting aid for self-reflection, not a validated questionnaire.
// It returns no total score, no percentage and no label for the person.
export function summarisePatterns(answers = {}) {
  return PATTERNS.map((pattern, order) => {
    const given = STATEMENTS.filter((s) => s.pattern === pattern)
      .map((s) => answers[s.id])
      .filter((value) => value === 0 || value === 1 || value === 2);
    // One answer says too little to describe a pattern.
    if (given.length < 2) return { pattern, order, level: 'unknown', mean: -1 };
    const mean = given.reduce((sum, value) => sum + value, 0) / given.length;
    const level = mean < 0.67 ? 'rarely' : mean < 1.34 ? 'sometimes' : 'often';
    return { pattern, order, level, mean };
  })
    .sort((a, b) => b.mean - a.mean || a.order - b.order)
    .map(({ pattern, level }) => ({ pattern, level }));
}
