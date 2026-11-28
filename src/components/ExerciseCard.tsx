import { useState } from 'react'
import { BODY_PARTS, EQUIPMENT, type WorkoutExercise } from '../types'

const bodyPartLabel = Object.fromEntries(BODY_PARTS.map((b) => [b.value, b.label]))
const equipmentLabel = Object.fromEntries(EQUIPMENT.map((e) => [e.value, e.label]))

interface ExerciseCardProps {
  index: number
  workoutExercise: WorkoutExercise
  onSwap: () => void
}

export function ExerciseCard({ index, workoutExercise, onSwap }: ExerciseCardProps) {
  const [expanded, setExpanded] = useState(false)
  const { exercise, sets, reps, restSeconds, finisher } = workoutExercise

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-zinc-500">#{index + 1}</div>
          <div className="text-base font-semibold text-zinc-100">{exercise.name}</div>
        </div>
        <button
          type="button"
          onClick={onSwap}
          className="shrink-0 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300"
        >
          Swap
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-300">
        <span className="font-medium text-emerald-400">
          {sets} sets × {reps} reps
        </span>
        <span>{restSeconds}s rest</span>
      </div>

      {finisher && (
        <div className="mt-2 inline-block rounded-md bg-amber-500/15 px-2 py-1 text-xs font-medium text-amber-400">
          Finish with a {finisher}
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-zinc-500">
        <span>{exercise.primaryMuscles.map((m) => bodyPartLabel[m]).join(', ')}</span>
        <span>·</span>
        <span>{exercise.equipment.map((e) => equipmentLabel[e]).join(', ')}</span>
      </div>

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mt-3 text-xs font-medium text-emerald-400"
      >
        {expanded ? 'Hide instructions' : 'Show instructions'}
      </button>
      {expanded && <p className="mt-1.5 text-sm text-zinc-300">{exercise.instructions}</p>}
    </div>
  )
}
