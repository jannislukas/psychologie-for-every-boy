# Concept

## Who it is for

Adults who often put others first, find it hard to say no, or give a lot while hoping for something they never ask for. The name says "boy" and the first examples come from the "Nice Guy" discussion, but nothing in the app requires a gender.

"Nice Guy Syndrome" is a popular self-help term, not a diagnosis. The app describes behaviour ("you say yes although you mean no"), never a type of person.

## Principles

1. **The user decides.** The app sorts and suggests. The user chooses focus, values and pace, and can skip every step.
2. **Observe before acting.** Nobody is asked to confront another person in the first step.
3. **Boundaries work both ways.** Exercises that teach asking also teach accepting a no. The goal is honest relationships, not getting one's way.
4. **No pressure to come back.** No streaks, points, reminders or shame about skipped steps.
5. **Say what is known.** Every step names its reasoning, and the documentation names its limits.
6. **Private by design.** What the app does not collect cannot leak.

## The five patterns

| Pattern | What it describes |
| --- | --- |
| Seeking approval | Adjusting so that others are happy |
| Weak boundaries | Saying yes while meaning no |
| Unspoken expectations | Giving and hoping others will notice what is wanted in return |
| Avoiding conflict | Keeping the peace and swallowing what is wrong |
| Putting yourself last | Knowing others' needs but not one's own |

These five are a working structure for the prototype, not an established scientific model. Professional review may change them.

## How the plan is built

1. Answers to the 15 statements sort the patterns. A pattern with fewer than two answers is shown as "too few answers".
2. The user picks one or two patterns.
3. Each pattern contributes four steps. With two patterns, the plan finishes one stage for both before moving on.
4. Unless the user answers "no" to the safety question, all steps that involve other people are left out.
5. The pace sets one or two steps a week.

The rules are fixed and readable in `src/core/`. The app uses no AI model.
