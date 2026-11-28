import { describe, expect, it } from 'vitest'
import { applyGenderTags, effectiveGenderTag } from './exerciseGenderTags'
import type { Exercise } from '../types'

function makeExercise(overrides: Partial<Exercise> = {}): Exercise {
  return {
    id: 'test-exercise',
    name: 'Test Exercise',
    primaryMuscles: ['chest'],
    secondaryMuscles: [],
    equipment: ['bodyweight'],
    type: 'compound',
    difficulty: 1,
    instructions: 'Do the thing.',
    ...overrides,
  }
}

describe('effectiveGenderTag', () => {
  it('falls back to the exercise\'s shipped default when there is no override', () => {
    expect(effectiveGenderTag(makeExercise({ excludeFor: ['male'] }), {})).toBe('male')
    expect(effectiveGenderTag(makeExercise(), {})).toBeNull()
  })

  it('prefers a saved override (keyed by name) over the shipped default', () => {
    const exercise = makeExercise({ excludeFor: ['male'] })
    expect(effectiveGenderTag(exercise, { 'Test Exercise': 'female' })).toBe('female')
    expect(effectiveGenderTag(exercise, { 'Test Exercise': null })).toBeNull()
  })
})

describe('applyGenderTags', () => {
  it('returns the same array reference when there are no tags to apply', () => {
    const exercises = [makeExercise()]
    expect(applyGenderTags(exercises, {})).toBe(exercises)
  })

  it('overrides excludeFor for tagged exercises and leaves others untouched', () => {
    const chest = makeExercise({ id: 'chest-ex', name: 'Chest Thing', excludeFor: ['male'] })
    const back = makeExercise({ id: 'back-ex', name: 'Back Thing' })
    const result = applyGenderTags([chest, back], { 'Chest Thing': 'female', 'Back Thing': 'male' })

    expect(result[0].excludeFor).toEqual(['female'])
    expect(result[1].excludeFor).toEqual(['male'])
  })

  it('clears excludeFor when the override is "no preference" (null)', () => {
    const exercise = makeExercise({ excludeFor: ['male'] })
    const result = applyGenderTags([exercise], { 'Test Exercise': null })
    expect(result[0].excludeFor).toBeUndefined()
  })

  it('applies one tag to every exercise sharing the same name, even with different ids', () => {
    // e.g. "Kettlebell Swing" exists under both Back and Full Body as separate ids.
    const backVariant = makeExercise({ id: 'kettlebell-swing-back', name: 'Kettlebell Swing', primaryMuscles: ['back'] })
    const fullBodyVariant = makeExercise({
      id: 'kettlebell-swing-fullbody',
      name: 'Kettlebell Swing',
      primaryMuscles: ['fullBody'],
    })
    const result = applyGenderTags([backVariant, fullBodyVariant], { 'Kettlebell Swing': 'female' })

    expect(result[0].excludeFor).toEqual(['female'])
    expect(result[1].excludeFor).toEqual(['female'])
  })
})
