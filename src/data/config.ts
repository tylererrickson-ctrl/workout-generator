import type { Intensity, IntensityConfig, TrainingGoal } from '../types'

/**
 * Two training regimes, each tuned across the same four intensity levels.
 * Single source of truth for volume/rest/difficulty per goal × intensity. Tune here.
 *
 * `growth` is modeled on Mike Mentzer's High-Intensity Training ("Heavy Duty"): very
 * few working sets (often just one) taken to true muscular failure, a moderate-low
 * rep range of roughly 6-10, and long rest so each set can be a maximal effort with
 * heavier weight. `endurance` follows standard muscular-endurance programming
 * (ACSM/NSCA): light-to-moderate load for high reps (15+) with short rest.
 */
export const WORKOUT_CONFIG: Record<TrainingGoal, Record<Intensity, IntensityConfig>> = {
  growth: {
    beginner: {
      label: 'Beginner',
      exerciseCount: 3,
      sets: [1, 2],
      reps: [8, 10],
      restSeconds: [120, 120],
      maxDifficulty: 2,
    },
    moderate: {
      label: 'Moderate',
      exerciseCount: 4,
      sets: [1, 2],
      reps: [7, 9],
      restSeconds: [135, 135],
      maxDifficulty: 3,
    },
    hard: {
      label: 'Hard',
      exerciseCount: 4,
      sets: [1, 2],
      reps: [6, 8],
      restSeconds: [150, 150],
      maxDifficulty: 4,
    },
    max: {
      label: 'Max',
      exerciseCount: 5,
      sets: [1, 2],
      reps: [6, 8],
      restSeconds: [150, 180],
      maxDifficulty: 4,
      finisher: 'dropset',
    },
  },
  endurance: {
    beginner: {
      label: 'Beginner',
      exerciseCount: 4,
      sets: [2, 3],
      reps: [15, 20],
      restSeconds: [30, 45],
      maxDifficulty: 2,
    },
    moderate: {
      label: 'Moderate',
      exerciseCount: 5,
      sets: [3, 3],
      reps: [15, 18],
      restSeconds: [30, 40],
      maxDifficulty: 3,
    },
    hard: {
      label: 'Hard',
      exerciseCount: 6,
      sets: [3, 4],
      reps: [15, 20],
      restSeconds: [25, 35],
      maxDifficulty: 4,
    },
    max: {
      label: 'Max',
      exerciseCount: 7,
      sets: [3, 4],
      reps: [18, 25],
      restSeconds: [20, 30],
      maxDifficulty: 4,
      finisher: 'superset',
    },
  },
}

export const INTENSITY_ORDER: Intensity[] = ['beginner', 'moderate', 'hard', 'max']
