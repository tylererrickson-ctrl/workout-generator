import { useMemo, useState } from 'react'
import { estimatedDurationMinutes } from '../lib/selectWorkout'
import { addWorkoutLog, loadWorkoutLogs } from '../lib/storage'
import { emptySets, findPreviousPerformance, parseSetCount, type PreviousPerformance } from '../lib/workoutLog'
import {
  BODY_PARTS,
  EQUIPMENT,
  TRAINING_GOALS,
  type ExerciseLogEntry,
  type GeneratedWorkout,
  type LoggedSet,
} from '../types'
import { WORKOUT_CONFIG } from '../data/config'
import { ExerciseCard } from './ExerciseCard'
import { WorkoutPlayer } from './WorkoutPlayer'

const bodyPartLabel = Object.fromEntries(BODY_PARTS.map((b) => [b.value, b.label]))
const equipmentLabel = Object.fromEntries(EQUIPMENT.map((e) => [e.value, e.label]))
const goalLabel = Object.fromEntries(TRAINING_GOALS.map((g) => [g.value, g.label]))

interface ResultsScreenProps {
  workout: GeneratedWorkout
  onRegenerate: () => void
  onSwap: (exerciseId: string) => void
  onSave: (name: string) => void
  onEdit: () => void
}

export function ResultsScreen({ workout, onRegenerate, onSwap, onSave, onEdit }: ResultsScreenProps) {
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const [isLogging, setIsLogging] = useState(false)
  const [logDraft, setLogDraft] = useState<Record<string, LoggedSet[]>>({})
  const [logSavedMessage, setLogSavedMessage] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [priorLogs] = useState(() => loadWorkoutLogs())
  const duration = estimatedDurationMinutes(workout)

  const previousByExercise = useMemo(() => {
    const map: Record<string, PreviousPerformance | null> = {}
    for (const we of workout.exercises) {
      map[we.exercise.id] = findPreviousPerformance(priorLogs, we.exercise.id)
    }
    return map
  }, [workout, priorLogs])

  const saveLogEntries = (sets: Record<string, LoggedSet[]>) => {
    const exercises: ExerciseLogEntry[] = workout.exercises.map((we) => ({
      exerciseId: we.exercise.id,
      exerciseName: we.exercise.name,
      sets: sets[we.exercise.id] ?? [],
    }))
    addWorkoutLog({ date: Date.now(), bodyParts: workout.bodyParts, intensity: workout.intensity, exercises })
    setLogSavedMessage('Logged!')
    setTimeout(() => setLogSavedMessage(null), 2000)
  }

  const finishGuidedWorkout = (log: Record<string, LoggedSet[]>) => {
    setIsPlaying(false)
    saveLogEntries(log)
  }

  const handleSave = () => {
    const defaultName = `${workout.bodyParts.map((b) => bodyPartLabel[b]).join(' + ')} · ${goalLabel[workout.goal]} · ${WORKOUT_CONFIG[workout.goal][workout.intensity].label}`
    onSave(defaultName)
    setSavedMessage('Saved!')
    setTimeout(() => setSavedMessage(null), 2000)
  }

  const startLogging = () => {
    const draft: Record<string, LoggedSet[]> = {}
    for (const we of workout.exercises) {
      draft[we.exercise.id] = emptySets(parseSetCount(we.sets))
    }
    setLogDraft(draft)
    setIsLogging(true)
  }

  const updateSet = (exerciseId: string, setIndex: number, field: 'weight' | 'reps', value: number | null) => {
    setLogDraft((prev) => {
      const sets = [...(prev[exerciseId] ?? [])]
      sets[setIndex] = { ...sets[setIndex], [field]: value }
      return { ...prev, [exerciseId]: sets }
    })
  }

  const saveLog = () => {
    setIsLogging(false)
    saveLogEntries(logDraft)
  }

  return (
    <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Your workout</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {workout.bodyParts.map((b) => bodyPartLabel[b]).join(', ')} · {goalLabel[workout.goal]} ·{' '}
            {WORKOUT_CONFIG[workout.goal][workout.intensity].label}
          </p>
        </div>
        <button type="button" onClick={onEdit} className="shrink-0 text-xs font-medium text-emerald-400">
          Edit
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm">
        <div>
          <span className="text-zinc-500">Duration </span>
          <span className="font-semibold text-zinc-100">~{duration} min</span>
        </div>
        <div>
          <span className="text-zinc-500">Equipment </span>
          <span className="font-semibold text-zinc-100">
            {workout.equipment.map((e) => equipmentLabel[e]).join(', ')}
          </span>
        </div>
      </div>

      {workout.warning && (
        <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
          {workout.warning}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3">
        {workout.exercises.map((we, i) => (
          <ExerciseCard
            key={we.exercise.id}
            index={i}
            workoutExercise={we}
            onSwap={() => onSwap(we.exercise.id)}
            loggedSets={isLogging ? (logDraft[we.exercise.id] ?? []) : undefined}
            onSetChange={
              isLogging ? (setIndex, field, value) => updateSet(we.exercise.id, setIndex, field, value) : undefined
            }
            previousPerformance={previousByExercise[we.exercise.id]}
          />
        ))}
        {workout.exercises.length === 0 && (
          <p className="text-sm text-zinc-400">
            No exercises matched these filters. Go back and select more equipment or body parts.
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2.5 pb-2">
        {isLogging ? (
          <>
            <button
              type="button"
              onClick={() => setIsLogging(false)}
              className="w-full rounded-xl border border-zinc-700 py-3.5 text-base font-semibold text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveLog}
              className="w-full rounded-xl bg-emerald-500 py-3.5 text-base font-semibold text-white"
            >
              {logSavedMessage ?? 'Save Log'}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              disabled={workout.exercises.length === 0}
              className="w-full rounded-xl bg-emerald-500 py-3.5 text-base font-semibold text-white disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500"
            >
              Start Workout
            </button>
            <button
              type="button"
              onClick={startLogging}
              disabled={workout.exercises.length === 0}
              className="w-full rounded-xl border border-zinc-700 py-3.5 text-base font-semibold text-zinc-200 disabled:cursor-not-allowed disabled:text-zinc-600"
            >
              {logSavedMessage ?? 'Log Workout'}
            </button>
            <button
              type="button"
              onClick={onRegenerate}
              className="w-full rounded-xl border border-zinc-700 py-3.5 text-base font-semibold text-zinc-200"
            >
              Regenerate Workout
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={workout.exercises.length === 0}
              className="w-full rounded-xl border border-zinc-700 py-3.5 text-base font-semibold text-zinc-200 disabled:cursor-not-allowed disabled:text-zinc-600"
            >
              {savedMessage ?? 'Save Workout'}
            </button>
          </>
        )}
      </div>

      {isPlaying && (
        <WorkoutPlayer
          workout={workout}
          previousByExercise={previousByExercise}
          onClose={() => setIsPlaying(false)}
          onFinish={finishGuidedWorkout}
        />
      )}
    </div>
  )
}
