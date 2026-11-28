import { describe, expect, it } from 'vitest'
import { EXERCISES } from '../data/exercises'
import { INTENSITY_CONFIG } from '../data/config'
import { selectWorkout } from './selectWorkout'
import type { Intensity } from '../types'

describe('selectWorkout', () => {
  it('never returns an exercise requiring equipment the user did not select', () => {
    const workout = selectWorkout(EXERCISES, ['chest', 'back'], ['bodyweight', 'dumbbells'], 'hard', 1)
    const available = new Set(['bodyweight', 'dumbbells'])
    for (const { exercise } of workout.exercises) {
      for (const item of exercise.equipment) {
        expect(available.has(item)).toBe(true)
      }
    }
  })

  it('respects the difficulty cap for every intensity level', () => {
    const intensities: Intensity[] = ['beginner', 'moderate', 'hard', 'max']
    for (const intensity of intensities) {
      const workout = selectWorkout(
        EXERCISES,
        ['chest', 'back', 'shoulders', 'quads', 'hamstrings', 'glutes', 'core'],
        ['bodyweight', 'dumbbells', 'barbell', 'kettlebell', 'bands', 'cable', 'pullupBar', 'bench', 'smithMachine', 'legPress'],
        intensity,
        1,
      )
      const maxDifficulty = INTENSITY_CONFIG[intensity].maxDifficulty
      for (const { exercise } of workout.exercises) {
        expect(exercise.difficulty).toBeLessThanOrEqual(maxDifficulty)
      }
    }
  })

  it('distributes exercises as evenly as possible across multiple body parts', () => {
    const workout = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'shoulders'],
      ['bodyweight', 'dumbbells', 'barbell', 'cable', 'bench', 'pullupBar'],
      'max',
      1,
    )
    const counts: Record<string, number> = { chest: 0, back: 0, shoulders: 0 }
    for (const { exercise } of workout.exercises) {
      for (const part of exercise.primaryMuscles) {
        if (part in counts) counts[part] += 1
      }
    }
    const values = Object.values(counts)
    expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(1)
  })

  it('handles too few qualifying exercises gracefully instead of throwing', () => {
    const workout = selectWorkout(EXERCISES, ['calves'], ['bands'], 'max', 1)
    expect(workout.exercises.length).toBeLessThan(INTENSITY_CONFIG.max.exerciseCount)
    expect(workout.exercises.length).toBeGreaterThanOrEqual(0)
    expect(workout.warning).toBeDefined()
  })

  it('produces the same workout for the same seed', () => {
    const a = selectWorkout(EXERCISES, ['chest', 'back', 'quads'], ['bodyweight', 'dumbbells', 'barbell', 'bench'], 'hard', 42)
    const b = selectWorkout(EXERCISES, ['chest', 'back', 'quads'], ['bodyweight', 'dumbbells', 'barbell', 'bench'], 'hard', 42)
    expect(a.exercises.map((e) => e.exercise.id)).toEqual(b.exercises.map((e) => e.exercise.id))
  })

  it('produces a different order for a different seed (sanity check on randomness)', () => {
    const a = selectWorkout(EXERCISES, ['chest', 'back', 'quads', 'hamstrings'], ['bodyweight', 'dumbbells', 'barbell', 'bench', 'cable'], 'max', 1)
    const b = selectWorkout(EXERCISES, ['chest', 'back', 'quads', 'hamstrings'], ['bodyweight', 'dumbbells', 'barbell', 'bench', 'cable'], 'max', 2)
    const aIds = a.exercises.map((e) => e.exercise.id)
    const bIds = b.exercises.map((e) => e.exercise.id)
    expect(aIds).not.toEqual(bIds)
  })

  it('never duplicates an exercise within a single workout', () => {
    const workout = selectWorkout(EXERCISES, ['chest'], ['bodyweight', 'dumbbells', 'barbell', 'bench', 'cable'], 'max', 7)
    const ids = workout.exercises.map((e) => e.exercise.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
