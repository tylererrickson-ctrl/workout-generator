# Workout Generator

Pick your target body parts, available equipment, and an intensity level, and get a
complete workout drawn from an 88-exercise library. Regenerate, swap individual
exercises, or save a workout for later — all client-side, nothing leaves your browser.

## Running it

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. Mobile-first layout — resize your browser or open
dev tools' device toolbar to see it as it's meant to be used (one-handed, at the gym).

```bash
npm test        # run the unit tests once
npm run build   # type-check and production build
```

## How it works

- **Body Parts → Equipment → Intensity → Workout.** Each step is its own screen; the
  top nav bar lets you jump back to any step you've already reached without losing
  the other selections (selections and the equipment/intensity config persist across
  steps, and your last choices are restored from `localStorage` next time you open
  the app).
- **Generate** builds a workout from the exercise library, filtered to only exercises
  where every piece of required equipment is selected and at least one primary
  muscle matches a chosen body part, capped at the intensity's max difficulty.
- **Regenerate Workout** picks a new random workout from your current selections.
- **Swap** replaces a single exercise with another match for the same body part,
  without disturbing the rest of the workout.
- **Save Workout** stores the current workout (and the selections that produced it)
  in `localStorage` so you can build a history of saved sessions.
- If too few exercises match your filters, the app shows what it could find plus a
  message naming which equipment would unlock more options.

Workout generation is deterministic given a seed — the same seed and selections
always produce the same workout, which is what the unit tests rely on.

## Project structure

```
src/
├── types.ts               # BodyPart, Equipment, Exercise, Intensity, etc.
├── data/
│   ├── exercises.ts        # the exercise library — see below to add to it
│   └── config.ts           # per-intensity sets/reps/rest/difficulty/count table
├── lib/
│   ├── rng.ts               # seeded PRNG + seeded shuffle
│   ├── selectWorkout.ts      # the pure selection algorithm (no React/DOM)
│   ├── selectWorkout.test.ts
│   └── storage.ts           # localStorage read/write helpers
├── components/               # one component per wizard screen, plus ExerciseCard
└── App.tsx                   # wizard state machine (current step + selections)
```

## Adding an exercise

Open [`src/data/exercises.ts`](src/data/exercises.ts) and append an entry to the
`EXERCISES` array:

```ts
{
  id: 'my-new-exercise',        // unique, kebab-case
  name: 'My New Exercise',
  primaryMuscles: ['chest'],    // BodyPart values the exercise targets
  secondaryMuscles: ['triceps'],
  equipment: ['dumbbells', 'bench'], // ALL of these must be selected to qualify
  type: 'compound',             // 'compound' | 'isolation'
  difficulty: 2,                // 1 (easiest) to 4 (hardest)
  instructions: 'Two or three short cues on how to perform it.',
  variationGroup: 'bench-press', // optional — shares a group with near-identical
                                  // variations so the algorithm won't place two
                                  // from the same group back to back
}
```

Valid `BodyPart` and `Equipment` values are listed in [`src/types.ts`](src/types.ts).
No other registration step is needed — the selection algorithm and all screens read
directly from this array.

## Tuning intensity (sets, reps, rest, difficulty)

All of that lives in one place: [`src/data/config.ts`](src/data/config.ts)'s
`INTENSITY_CONFIG` object. Change a number there and it applies everywhere.
