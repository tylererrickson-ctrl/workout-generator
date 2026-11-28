export type BodyPart =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core'
  | 'fullBody'

export type Equipment =
  | 'bodyweight'
  | 'dumbbells'
  | 'barbell'
  | 'kettlebell'
  | 'bands'
  | 'cable'
  | 'pullupBar'
  | 'bench'
  | 'smithMachine'
  | 'legPress'

export type Difficulty = 1 | 2 | 3 | 4

export type ExerciseType = 'compound' | 'isolation'

export type Gender = 'male' | 'female'

export interface Exercise {
  id: string
  name: string
  primaryMuscles: BodyPart[]
  secondaryMuscles: BodyPart[]
  equipment: Equipment[]
  type: ExerciseType
  difficulty: Difficulty
  instructions: string
  /** Exercises sharing a group are treated as near-identical variations and kept apart in ordering. */
  variationGroup?: string
  /** Skipped entirely when the trainee picked one of these genders. */
  excludeFor?: Gender[]
}

export type Intensity = 'beginner' | 'moderate' | 'hard' | 'max'

export type TrainingGoal = 'growth' | 'endurance'

export interface IntensityConfig {
  label: string
  exerciseCount: number
  sets: [number, number]
  reps: [number, number]
  restSeconds: [number, number]
  maxDifficulty: Difficulty
  finisher?: 'superset' | 'dropset'
}

export interface WorkoutExercise {
  exercise: Exercise
  sets: string
  reps: string
  restSeconds: string
  finisher?: 'superset' | 'dropset'
}

export interface GeneratedWorkout {
  exercises: WorkoutExercise[]
  bodyParts: BodyPart[]
  equipment: Equipment[]
  goal: TrainingGoal
  intensity: Intensity
  gender: Gender | null
  seed: number
  warning?: string
  createdAt: number
}

export interface LoggedSet {
  weight: number | null
  reps: number | null
}

export interface ExerciseLogEntry {
  exerciseId: string
  exerciseName: string
  sets: LoggedSet[]
}

export interface WorkoutLog {
  id: string
  date: number
  bodyParts: BodyPart[]
  intensity: Intensity
  exercises: ExerciseLogEntry[]
}

export interface SavedWorkout extends GeneratedWorkout {
  id: string
  name: string
}

export interface Selections {
  bodyParts: BodyPart[]
  equipment: Equipment[]
  goal: TrainingGoal | null
  intensity: Intensity | null
  gender: Gender | null
}

export const BODY_PARTS: { value: BodyPart; label: string }[] = [
  { value: 'chest', label: 'Chest' },
  { value: 'back', label: 'Back' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'biceps', label: 'Biceps' },
  { value: 'triceps', label: 'Triceps' },
  { value: 'quads', label: 'Quads' },
  { value: 'hamstrings', label: 'Hamstrings' },
  { value: 'glutes', label: 'Glutes' },
  { value: 'calves', label: 'Calves' },
  { value: 'core', label: 'Core' },
  { value: 'fullBody', label: 'Full Body' },
]

export const TRAINING_GOALS: { value: TrainingGoal; label: string }[] = [
  { value: 'growth', label: 'Muscle Growth' },
  { value: 'endurance', label: 'Muscle Endurance' },
]

export const GENDERS: { value: Gender; label: string }[] = [
  { value: 'male', label: 'Men' },
  { value: 'female', label: 'Women' },
]

export const EQUIPMENT: { value: Equipment; label: string }[] = [
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'bands', label: 'Resistance Bands' },
  { value: 'cable', label: 'Cable Machine' },
  { value: 'pullupBar', label: 'Pull-up Bar' },
  { value: 'bench', label: 'Bench' },
  { value: 'smithMachine', label: 'Smith Machine' },
  { value: 'legPress', label: 'Leg Press' },
]
