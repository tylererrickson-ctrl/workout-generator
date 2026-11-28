import type { LoggedSet } from '../types'

/** "4-5" -> 5, "3" -> 3. Used to size the logging rows to the intensity's set count. */
export function parseSetCount(setsLabel: string): number {
  const parts = setsLabel.split('-').map(Number)
  return Math.max(...parts)
}

/** "45-60s" -> 53, "30s" -> 30. Used to drive the rest countdown in the guided player. */
export function parseRestSeconds(restLabel: string): number {
  const numbers = restLabel.match(/\d+/g)?.map(Number) ?? []
  if (numbers.length === 0) return 30
  return Math.round(numbers.reduce((sum, n) => sum + n, 0) / numbers.length)
}

export function emptySets(count: number): LoggedSet[] {
  return Array.from({ length: count }, () => ({ weight: null, reps: null }))
}

/** Parses a logging input's raw string value, treating blank as "not entered". */
export function parseInputValue(raw: string): number | null {
  return raw === '' ? null : Number(raw)
}

export function hasLoggedData(sets: LoggedSet[]): boolean {
  return sets.some((s) => s.weight != null || s.reps != null)
}

export function topWeight(sets: LoggedSet[]): number {
  return Math.max(0, ...sets.map((s) => s.weight ?? 0))
}
