import type { Gender, GeneratedWorkout, SavedWorkout, Selections, WorkoutLog } from '../types'

const SELECTIONS_KEY = 'workout-generator:last-selections'
const SAVED_WORKOUTS_KEY = 'workout-generator:saved-workouts'
const WORKOUT_LOGS_KEY = 'workout-generator:workout-logs'
const EXERCISE_GENDER_TAGS_KEY = 'workout-generator:exercise-gender-tags'

function readJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // localStorage unavailable (private mode, quota, etc.) - fail silently
  }
}

export function loadSelections(): Selections | null {
  return readJSON<Selections>(SELECTIONS_KEY)
}

export function saveSelections(selections: Selections): void {
  writeJSON(SELECTIONS_KEY, selections)
}

export function loadSavedWorkouts(): SavedWorkout[] {
  return readJSON<SavedWorkout[]>(SAVED_WORKOUTS_KEY) ?? []
}

export function saveWorkout(workout: GeneratedWorkout, name: string): SavedWorkout {
  const saved: SavedWorkout = {
    ...workout,
    id: `${workout.createdAt}-${Math.round(Math.random() * 1e6)}`,
    name,
  }
  const existing = loadSavedWorkouts()
  writeJSON(SAVED_WORKOUTS_KEY, [saved, ...existing])
  return saved
}

export function deleteSavedWorkout(id: string): void {
  const existing = loadSavedWorkouts()
  writeJSON(
    SAVED_WORKOUTS_KEY,
    existing.filter((w) => w.id !== id),
  )
}

export function loadWorkoutLogs(): WorkoutLog[] {
  return readJSON<WorkoutLog[]>(WORKOUT_LOGS_KEY) ?? []
}

export function addWorkoutLog(log: Omit<WorkoutLog, 'id'>): WorkoutLog {
  const saved: WorkoutLog = { ...log, id: `${log.date}-${Math.round(Math.random() * 1e6)}` }
  const existing = loadWorkoutLogs()
  writeJSON(WORKOUT_LOGS_KEY, [saved, ...existing])
  return saved
}

/**
 * User-set per-exercise gender tag, keyed by exercise name (see exerciseGenderTags.ts for why
 * it's name and not id). Overrides the exercise's shipped default.
 */
export function loadExerciseGenderTags(): Record<string, Gender | null> {
  return readJSON<Record<string, Gender | null>>(EXERCISE_GENDER_TAGS_KEY) ?? {}
}

export function saveExerciseGenderTag(exerciseName: string, value: Gender | null): void {
  const existing = loadExerciseGenderTags()
  writeJSON(EXERCISE_GENDER_TAGS_KEY, { ...existing, [exerciseName]: value })
}
