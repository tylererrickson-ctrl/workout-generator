import { describe, expect, it } from 'vitest'
import { EXERCISES } from '../data/exercises'
import { WORKOUT_CONFIG } from '../data/config'
import { selectWorkout } from './selectWorkout'
import type { Intensity, TrainingGoal } from '../types'

describe('selectWorkout', () => {
  it('never returns an exercise requiring equipment the user did not select', () => {
    const workout = selectWorkout(EXERCISES, ['chest', 'back'], ['bodyweight', 'dumbbells'], 'growth', 'hard', 1)
    const available = new Set(['bodyweight', 'dumbbells'])
    for (const { exercise } of workout.exercises) {
      for (const item of exercise.equipment) {
        expect(available.has(item)).toBe(true)
      }
    }
  })

  it('respects the difficulty cap for every goal and intensity level', () => {
    const goals: TrainingGoal[] = ['growth', 'endurance']
    const intensities: Intensity[] = ['beginner', 'moderate', 'hard', 'max']
    for (const goal of goals) {
      for (const intensity of intensities) {
        const workout = selectWorkout(
          EXERCISES,
          ['chest', 'back', 'shoulders', 'quads', 'hamstrings', 'glutes', 'core'],
          ['bodyweight', 'dumbbells', 'barbell', 'kettlebell', 'bands', 'cable', 'pullupBar', 'bench', 'smithMachine', 'legPress'],
          goal,
          intensity,
          1,
        )
        const maxDifficulty = WORKOUT_CONFIG[goal][intensity].maxDifficulty
        for (const { exercise } of workout.exercises) {
          expect(exercise.difficulty).toBeLessThanOrEqual(maxDifficulty)
        }
      }
    }
  })

  it('distributes exercises as evenly as possible across multiple body parts', () => {
    const workout = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'shoulders'],
      ['bodyweight', 'dumbbells', 'barbell', 'cable', 'bench', 'pullupBar'],
      'growth',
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
    const workout = selectWorkout(EXERCISES, ['calves'], ['bands'], 'growth', 'max', 1)
    expect(workout.exercises.length).toBeLessThan(WORKOUT_CONFIG.growth.max.exerciseCount)
    expect(workout.exercises.length).toBeGreaterThanOrEqual(0)
    expect(workout.warning).toBeDefined()
  })

  it('produces the same workout for the same seed', () => {
    const a = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'quads'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench'],
      'growth',
      'hard',
      42,
    )
    const b = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'quads'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench'],
      'growth',
      'hard',
      42,
    )
    expect(a.exercises.map((e) => e.exercise.id)).toEqual(b.exercises.map((e) => e.exercise.id))
  })

  it('produces a different order for a different seed (sanity check on randomness)', () => {
    const a = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'quads', 'hamstrings'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench', 'cable'],
      'growth',
      'max',
      1,
    )
    const b = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'quads', 'hamstrings'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench', 'cable'],
      'growth',
      'max',
      2,
    )
    const aIds = a.exercises.map((e) => e.exercise.id)
    const bIds = b.exercises.map((e) => e.exercise.id)
    expect(aIds).not.toEqual(bIds)
  })

  it('never duplicates an exercise within a single workout', () => {
    const workout = selectWorkout(
      EXERCISES,
      ['chest'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench', 'cable'],
      'growth',
      'max',
      7,
    )
    const ids = workout.exercises.map((e) => e.exercise.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('gives growth workouts fewer, lower-rep sets and more rest than endurance at the same intensity', () => {
    const growth = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'quads'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench'],
      'growth',
      'hard',
      1,
    )
    const endurance = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'quads'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench'],
      'endurance',
      'hard',
      1,
    )
    expect(growth.exercises.length).toBeGreaterThan(0)
    expect(endurance.exercises.length).toBeGreaterThan(0)

    const growthConfig = WORKOUT_CONFIG.growth.hard
    const enduranceConfig = WORKOUT_CONFIG.endurance.hard
    expect(growthConfig.reps[1]).toBeLessThan(enduranceConfig.reps[0])
    expect(growthConfig.sets[1]).toBeLessThanOrEqual(enduranceConfig.sets[0])
    expect(growthConfig.restSeconds[0]).toBeGreaterThan(enduranceConfig.restSeconds[1])

    for (const we of growth.exercises) {
      expect(we.reps).toBe(`${growthConfig.reps[0]}-${growthConfig.reps[1]}`)
      expect(we.restSeconds).toBe(`${growthConfig.restSeconds[0]}`)
    }
    for (const we of endurance.exercises) {
      expect(we.reps).toBe(`${enduranceConfig.reps[0]}-${enduranceConfig.reps[1]}`)
    }
  })
})
