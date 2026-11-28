import { describe, expect, it } from 'vitest'
import { EXERCISES } from './exercises'
import { EXERCISE_VISUALS } from './exerciseVisuals'
import { PATTERNS } from './visualPatterns'

describe('exercise visuals', () => {
  it('maps every exercise to a diagram pattern', () => {
    for (const exercise of EXERCISES) {
      expect(EXERCISE_VISUALS[exercise.id], `missing visual for ${exercise.id}`).toBeDefined()
    }
  })

  it('only uses defined pattern keys', () => {
    for (const [id, pattern] of Object.entries(EXERCISE_VISUALS)) {
      expect(PATTERNS[pattern], `unknown pattern "${pattern}" for ${id}`).toBeDefined()
    }
  })
})
