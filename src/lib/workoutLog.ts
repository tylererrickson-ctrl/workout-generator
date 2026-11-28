import type { LoggedSet } from '../types'

/** "4-5" -> 5, "3" -> 3. Used to size the logging rows to the intensity's set count. */
export function parseSetCount(setsLabel: string): number {
  const parts = setsLabel.split('-').map(Number)
  return Math.max(...parts)
}

export function emptySets(count: number): LoggedSet[] {
  return Array.from({ length: count }, () => ({ weight: null, reps: null }))
}

export function hasLoggedData(sets: LoggedSet[]): boolean {
  return sets.some((s) => s.weight != null || s.reps != null)
}

export function topWeight(sets: LoggedSet[]): number {
  return Math.max(0, ...sets.map((s) => s.weight ?? 0))
}
