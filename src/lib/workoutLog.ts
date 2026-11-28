import type { LoggedSet, WorkoutLog } from '../types'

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

export interface PreviousPerformance {
  date: number
  sets: LoggedSet[]
}

/** Most recent prior logged performance for an exercise, across all saved workout logs. */
export function findPreviousPerformance(logs: WorkoutLog[], exerciseId: string): PreviousPerformance | null {
  let best: PreviousPerformance | null = null
  for (const log of logs) {
    const entry = log.exercises.find((e) => e.exerciseId === exerciseId)
    if (!entry || !hasLoggedData(entry.sets)) continue
    if (!best || log.date > best.date) best = { date: log.date, sets: entry.sets }
  }
  return best
}

/** "135x8" style summary for a single logged set, or null if nothing was entered. */
export function formatLoggedSet(set: LoggedSet | undefined): string | null {
  if (!set || (set.weight == null && set.reps == null)) return null
  return `${set.weight ?? '-'}×${set.reps ?? '-'}`
}
