import { describe, expect, it } from 'vitest'
import { EXERCISES } from '../data/exercises'
import { WORKOUT_CONFIG } from '../data/config'
import { resolveDesiredExerciseCount, selectWorkout } from './selectWorkout'
import type { Equipment, Intensity, TrainingGoal } from '../types'

describe('selectWorkout', () => {
  it('never returns an exercise requiring equipment the user did not select', () => {
    const workout = selectWorkout(
      EXERCISES,
      ['chest', 'back'],
      ['bodyweight', 'dumbbells'],
      'growth',
      'hard',
      null,
      1,
    )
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
          null,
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
      null,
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
    const workout = selectWorkout(EXERCISES, ['calves'], ['bands'], 'growth', 'max', null, 1)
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
      null,
      42,
    )
    const b = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'quads'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench'],
      'growth',
      'hard',
      null,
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
      null,
      1,
    )
    const b = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'quads', 'hamstrings'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench', 'cable'],
      'growth',
      'max',
      null,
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
      null,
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
      null,
      1,
    )
    const endurance = selectWorkout(
      EXERCISES,
      ['chest', 'back', 'quads'],
      ['bodyweight', 'dumbbells', 'barbell', 'bench'],
      'endurance',
      'hard',
      null,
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

describe('resolveDesiredExerciseCount', () => {
  it('leaves the base count alone for a single body part, normal or special', () => {
    expect(resolveDesiredExerciseCount(4, ['chest'])).toBe(4)
    expect(resolveDesiredExerciseCount(4, ['core'])).toBe(4)
    expect(resolveDesiredExerciseCount(4, ['fullBody'])).toBe(4)
  })

  it('scales linearly per additional normal body part: 2=1.5x, 3=2x, 4=2.5x', () => {
    expect(resolveDesiredExerciseCount(4, ['chest', 'back'])).toBe(6)
    expect(resolveDesiredExerciseCount(4, ['chest', 'back', 'quads'])).toBe(8)
    expect(resolveDesiredExerciseCount(4, ['chest', 'back', 'quads', 'hamstrings'])).toBe(10)
  })

  it("doesn't let core/full body participate in the linear scaling, only a flat +2 each", () => {
    // 1 normal part (unscaled, 4) + 1 special part floor (+2) = 6
    expect(resolveDesiredExerciseCount(4, ['chest', 'core'])).toBe(6)
    // 2 normal parts (1.5x, 6) + 1 special part floor (+2) = 8
    expect(resolveDesiredExerciseCount(4, ['chest', 'back', 'core'])).toBe(8)
  })

  it('gives special-only combinations just their flat floor', () => {
    expect(resolveDesiredExerciseCount(4, ['core', 'fullBody'])).toBe(4)
  })
})

describe('selectWorkout exercise count scaling', () => {
  it('generates 1.5x as many exercises for two normal body parts, given enough candidates', () => {
    const equipment: Equipment[] = ['bodyweight', 'dumbbells', 'barbell', 'bench', 'cable', 'pullupBar']
    const oneBodyPart = selectWorkout(EXERCISES, ['chest'], equipment, 'growth', 'hard', null, 1)
    const twoBodyParts = selectWorkout(EXERCISES, ['chest', 'back'], equipment, 'growth', 'hard', null, 1)

    const baseCount = WORKOUT_CONFIG.growth.hard.exerciseCount
    expect(oneBodyPart.exercises.length).toBe(baseCount)
    expect(twoBodyParts.exercises.length).toBe(resolveDesiredExerciseCount(baseCount, ['chest', 'back']))
    expect(twoBodyParts.exercises.length).toBeGreaterThan(oneBodyPart.exercises.length)
  })

  it('guarantees Core at least 2 exercises when mixed with normal body parts', () => {
    const equipment: Equipment[] = ['bodyweight', 'dumbbells', 'barbell', 'bench', 'cable', 'pullupBar']
    const workout = selectWorkout(EXERCISES, ['chest', 'back', 'core'], equipment, 'growth', 'hard', null, 1)
    const coreCount = workout.exercises.filter((we) => we.exercise.primaryMuscles.includes('core')).length
    expect(coreCount).toBeGreaterThanOrEqual(2)
  })
})

describe('selectWorkout gender filtering', () => {
  const equipment: Equipment[] = ['bodyweight', 'dumbbells', 'barbell', 'bench', 'kettlebell']

  it('excludes barbell/dumbbell hip thrusts when "male" is selected', () => {
    const workout = selectWorkout(EXERCISES, ['glutes'], equipment, 'growth', 'max', 'male', 1)
    const ids = workout.exercises.map((e) => e.exercise.id)
    expect(ids).not.toContain('barbell-hip-thrust')
    expect(ids).not.toContain('dumbbell-hip-thrust')
  })

  it('still allows hip thrusts for "female" and for no preference', () => {
    for (const gender of ['female', null] as const) {
      const workout = selectWorkout(EXERCISES, ['glutes'], equipment, 'growth', 'max', gender, 1)
      const ids = workout.exercises.map((e) => e.exercise.id)
      expect(ids.includes('barbell-hip-thrust') || ids.includes('dumbbell-hip-thrust')).toBe(true)
    }
  })
})
