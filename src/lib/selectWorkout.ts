import { WORKOUT_CONFIG } from '../data/config'
import { createRng, seededShuffle } from './rng'
import {
  EQUIPMENT,
  type BodyPart,
  type Equipment,
  type Exercise,
  type GeneratedWorkout,
  type Intensity,
  type TrainingGoal,
  type WorkoutExercise,
} from '../types'

const EQUIPMENT_LABEL = Object.fromEntries(EQUIPMENT.map((e) => [e.value, e.label])) as Record<Equipment, string>

function formatRange(range: [number, number]): string {
  return range[0] === range[1] ? `${range[0]}` : `${range[0]}-${range[1]}`
}

function matchesEquipment(exercise: Exercise, available: Set<Equipment>): boolean {
  return exercise.equipment.every((item) => available.has(item))
}

function matchesBodyPart(exercise: Exercise, targets: Set<BodyPart>): boolean {
  return exercise.primaryMuscles.some((m) => targets.has(m))
}

/** Candidates an exercise could count toward, restricted to the user's selected body parts. */
function matchingParts(exercise: Exercise, targets: Set<BodyPart>): BodyPart[] {
  return exercise.primaryMuscles.filter((m) => targets.has(m))
}

export function getQualifyingExercises(
  exercises: Exercise[],
  bodyParts: BodyPart[],
  equipment: Equipment[],
  goal: TrainingGoal,
  intensity: Intensity,
): Exercise[] {
  const targets = new Set(bodyParts)
  const available = new Set(equipment)
  const maxDifficulty = WORKOUT_CONFIG[goal][intensity].maxDifficulty
  return exercises.filter(
    (ex) =>
      matchesEquipment(ex, available) &&
      matchesBodyPart(ex, targets) &&
      ex.difficulty <= maxDifficulty,
  )
}

/**
 * Picks `count` exercises from `candidates`, distributing as evenly as possible
 * across `bodyParts`. Each round assigns the next pick to whichever covered
 * body part currently has the fewest exercises, breaking ties with a seeded
 * shuffle so results stay reproducible.
 */
function distributeAcrossBodyParts(
  candidates: Exercise[],
  bodyParts: BodyPart[],
  count: number,
  rng: () => number,
): Exercise[] {
  const pool = seededShuffle(candidates, rng)
  const picked: Exercise[] = []
  const pickedIds = new Set<string>()
  const coverage: Record<string, number> = Object.fromEntries(bodyParts.map((bp) => [bp, 0]))

  while (picked.length < count) {
    const remaining = pool.filter((ex) => !pickedIds.has(ex.id))
    if (remaining.length === 0) break

    const sortedParts = [...bodyParts].sort((a, b) => coverage[a] - coverage[b])

    let chosen: Exercise | undefined
    for (const part of sortedParts) {
      chosen = remaining.find((ex) => ex.primaryMuscles.includes(part))
      if (chosen) break
    }
    if (!chosen) chosen = remaining[0]

    picked.push(chosen)
    pickedIds.add(chosen.id)
    for (const part of matchingParts(chosen, new Set(bodyParts))) {
      coverage[part] = (coverage[part] ?? 0) + 1
    }
  }

  return picked
}

/** Compound-first, then isolation; stable within each group. */
function orderByType(exercises: Exercise[]): Exercise[] {
  const compounds = exercises.filter((ex) => ex.type === 'compound')
  const isolations = exercises.filter((ex) => ex.type === 'isolation')
  return [...compounds, ...isolations]
}

/** Swaps adjacent exercises that share a variationGroup so near-duplicates aren't back to back. */
function deconflictAdjacentVariations(exercises: Exercise[]): Exercise[] {
  const result = [...exercises]
  for (let i = 1; i < result.length; i++) {
    const prev = result[i - 1]
    const curr = result[i]
    if (!curr.variationGroup || curr.variationGroup !== prev.variationGroup) continue

    const swapIndex = result.findIndex(
      (ex, idx) => idx > i && ex.variationGroup !== prev.variationGroup,
    )
    if (swapIndex !== -1) {
      ;[result[i], result[swapIndex]] = [result[swapIndex], result[i]]
    }
  }
  return result
}

function missingEquipmentSuggestions(
  exercises: Exercise[],
  bodyParts: BodyPart[],
  equipment: Equipment[],
  goal: TrainingGoal,
  intensity: Intensity,
): string | undefined {
  const targets = new Set(bodyParts)
  const available = new Set(equipment)
  const maxDifficulty = WORKOUT_CONFIG[goal][intensity].maxDifficulty

  const unlockedBy = new Map<Equipment, number>()
  for (const ex of exercises) {
    if (!matchesBodyPart(ex, targets) || ex.difficulty > maxDifficulty) continue
    if (matchesEquipment(ex, available)) continue
    const missing = ex.equipment.filter((e) => !available.has(e))
    if (missing.length !== 1) continue
    unlockedBy.set(missing[0], (unlockedBy.get(missing[0]) ?? 0) + 1)
  }

  const ranked = [...unlockedBy.entries()].sort((a, b) => b[1] - a[1])
  if (ranked.length === 0) return undefined

  const names = ranked.slice(0, 3).map(([equip]) => EQUIPMENT_LABEL[equip])
  return `Add ${names.join(', ')} to unlock more exercises for this selection.`
}

function toWorkoutExercise(exercise: Exercise, goal: TrainingGoal, intensity: Intensity): WorkoutExercise {
  const config = WORKOUT_CONFIG[goal][intensity]
  return {
    exercise,
    sets: formatRange(config.sets),
    reps: formatRange(config.reps),
    restSeconds: formatRange(config.restSeconds),
    finisher: undefined,
  }
}

export interface SelectWorkoutOptions {
  excludeIds?: string[]
}

export function selectWorkout(
  allExercises: Exercise[],
  bodyParts: BodyPart[],
  equipment: Equipment[],
  goal: TrainingGoal,
  intensity: Intensity,
  seed: number,
  options: SelectWorkoutOptions = {},
): GeneratedWorkout {
  const config = WORKOUT_CONFIG[goal][intensity]
  const rng = createRng(seed)

  const excludeIds = new Set(options.excludeIds ?? [])
  const candidates = getQualifyingExercises(allExercises, bodyParts, equipment, goal, intensity).filter(
    (ex) => !excludeIds.has(ex.id),
  )

  const targetCount = Math.min(config.exerciseCount, candidates.length)
  const distributed = distributeAcrossBodyParts(candidates, bodyParts, targetCount, rng)
  const ordered = orderByType(distributed)
  const final = deconflictAdjacentVariations(ordered)

  const workoutExercises = final.map((ex) => toWorkoutExercise(ex, goal, intensity))
  if (config.finisher && workoutExercises.length > 0) {
    workoutExercises[workoutExercises.length - 1].finisher = config.finisher
  }

  const warning =
    final.length < config.exerciseCount
      ? (() => {
          const base = `Only found ${final.length} of ${config.exerciseCount} exercises for this selection.`
          const suggestion = missingEquipmentSuggestions(allExercises, bodyParts, equipment, goal, intensity)
          return suggestion ? `${base} ${suggestion}` : base
        })()
      : undefined

  return {
    exercises: workoutExercises,
    bodyParts,
    equipment,
    goal,
    intensity,
    seed,
    warning,
    createdAt: Date.now(),
  }
}

/** Regenerates a single exercise slot with a same-body-part replacement, excluding the current workout. */
export function swapExercise(
  allExercises: Exercise[],
  workout: GeneratedWorkout,
  exerciseId: string,
  seed: number,
): GeneratedWorkout {
  const slotIndex = workout.exercises.findIndex((we) => we.exercise.id === exerciseId)
  if (slotIndex === -1) return workout

  const current = workout.exercises[slotIndex].exercise
  const excludeIds = workout.exercises.map((we) => we.exercise.id)

  const candidates = getQualifyingExercises(
    allExercises,
    workout.bodyParts,
    workout.equipment,
    workout.goal,
    workout.intensity,
  ).filter(
    (ex) => !excludeIds.includes(ex.id) && ex.primaryMuscles.some((m) => current.primaryMuscles.includes(m)),
  )

  if (candidates.length === 0) return workout

  const rng = createRng(seed)
  const [replacement] = seededShuffle(candidates, rng)

  const nextExercises = [...workout.exercises]
  nextExercises[slotIndex] = toWorkoutExercise(replacement, workout.goal, workout.intensity)
  if (workout.exercises[slotIndex].finisher) {
    nextExercises[slotIndex].finisher = workout.exercises[slotIndex].finisher
  }

  return { ...workout, exercises: nextExercises, seed }
}

export function estimatedDurationMinutes(workout: GeneratedWorkout): number {
  const config = WORKOUT_CONFIG[workout.goal][workout.intensity]
  const avgSets = (config.sets[0] + config.sets[1]) / 2
  const avgRest = (config.restSeconds[0] + config.restSeconds[1]) / 2
  const perSetWorkSeconds = 40
  const perExerciseSeconds = avgSets * (perSetWorkSeconds + avgRest)
  const total = perExerciseSeconds * workout.exercises.length
  return Math.round(total / 60)
}
