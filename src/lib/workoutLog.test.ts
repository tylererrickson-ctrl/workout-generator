import { describe, expect, it } from 'vitest'
import { emptySets, hasLoggedData, parseInputValue, parseRestSeconds, parseSetCount, topWeight } from './workoutLog'

describe('parseSetCount', () => {
  it('parses a range to its upper bound', () => {
    expect(parseSetCount('4-5')).toBe(5)
  })

  it('parses a fixed value', () => {
    expect(parseSetCount('3')).toBe(3)
  })
})

describe('parseRestSeconds', () => {
  it('averages a range', () => {
    expect(parseRestSeconds('45-60s')).toBe(53)
  })

  it('parses a fixed value', () => {
    expect(parseRestSeconds('30s')).toBe(30)
  })

  it('falls back to 30s when nothing parses', () => {
    expect(parseRestSeconds('')).toBe(30)
  })
})

describe('emptySets', () => {
  it('creates the requested number of blank rows', () => {
    const sets = emptySets(3)
    expect(sets).toHaveLength(3)
    expect(sets.every((s) => s.weight === null && s.reps === null)).toBe(true)
  })
})

describe('hasLoggedData', () => {
  it('is false when every row is blank', () => {
    expect(hasLoggedData(emptySets(3))).toBe(false)
  })

  it('is true when at least one row has a value', () => {
    expect(hasLoggedData([{ weight: 135, reps: null }, { weight: null, reps: null }])).toBe(true)
  })
})

describe('parseInputValue', () => {
  it('parses a numeric string', () => {
    expect(parseInputValue('135')).toBe(135)
  })

  it('treats a blank string as not entered', () => {
    expect(parseInputValue('')).toBeNull()
  })
})

describe('topWeight', () => {
  it('returns the heaviest logged set', () => {
    expect(topWeight([{ weight: 95, reps: 10 }, { weight: 115, reps: 8 }, { weight: null, reps: null }])).toBe(115)
  })

  it('returns 0 when nothing is logged', () => {
    expect(topWeight(emptySets(3))).toBe(0)
  })
})
