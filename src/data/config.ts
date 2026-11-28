import type { Intensity, IntensityConfig } from '../types'

/** Single source of truth for volume/rest/difficulty per intensity level. Tune here. */
export const INTENSITY_CONFIG: Record<Intensity, IntensityConfig> = {
  beginner: {
    label: 'Beginner',
    exerciseCount: 4,
    sets: [2, 3],
    reps: [12, 15],
    restSeconds: [90, 90],
    maxDifficulty: 2,
  },
  moderate: {
    label: 'Moderate',
    exerciseCount: 5,
    sets: [3, 3],
    reps: [10, 12],
    restSeconds: [75, 75],
    maxDifficulty: 3,
  },
  hard: {
    label: 'Hard',
    exerciseCount: 6,
    sets: [4, 4],
    reps: [8, 10],
    restSeconds: [60, 60],
    maxDifficulty: 4,
  },
  max: {
    label: 'Max',
    exerciseCount: 7,
    sets: [4, 5],
    reps: [6, 8],
    restSeconds: [45, 60],
    maxDifficulty: 4,
    finisher: 'superset',
  },
}

export const INTENSITY_ORDER: Intensity[] = ['beginner', 'moderate', 'hard', 'max']
