import { useState } from 'react'
import { ExerciseDiagram } from './ExerciseDiagram'
import { EXERCISE_VISUALS } from '../data/exerciseVisuals'
import { formatLoggedSet, parseInputValue, type PreviousPerformance } from '../lib/workoutLog'
import { BODY_PARTS, EQUIPMENT, type LoggedSet, type WorkoutExercise } from '../types'

const bodyPartLabel = Object.fromEntries(BODY_PARTS.map((b) => [b.value, b.label]))
const equipmentLabel = Object.fromEntries(EQUIPMENT.map((e) => [e.value, e.label]))

interface ExerciseCardProps {
  index: number
  workoutExercise: WorkoutExercise
  onSwap: () => void
  loggedSets?: LoggedSet[]
  onSetChange?: (setIndex: number, field: 'weight' | 'reps', value: number | null) => void
  previousPerformance?: PreviousPerformance | null
}

export function ExerciseCard({
  index,
  workoutExercise,
  onSwap,
  loggedSets,
  onSetChange,
  previousPerformance,
}: ExerciseCardProps) {
  const [expanded, setExpanded] = useState(false)
  const { exercise, sets, reps, restSeconds, finisher } = workoutExercise
  const pattern = EXERCISE_VISUALS[exercise.id]

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {pattern && (
            <ExerciseDiagram pattern={pattern} className="h-16 w-20 shrink-0 text-zinc-400" />
          )}
          <div>
            <div className="text-xs font-medium text-zinc-500">#{index + 1}</div>
            <div className="text-base font-semibold text-zinc-100">{exercise.name}</div>
          </div>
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

      {loggedSets && onSetChange && (
        <div className="mt-3 flex flex-col gap-1.5 border-t border-zinc-800 pt-3">
          <div className="text-xs font-medium text-zinc-500">Log your sets</div>
          {loggedSets.map((set, i) => {
            const previousSet = formatLoggedSet(previousPerformance?.sets[i])
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="w-10 shrink-0 text-xs text-zinc-500">Set {i + 1}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  placeholder="lbs"
                  value={set.weight ?? ''}
                  onChange={(e) => onSetChange(i, 'weight', parseInputValue(e.target.value))}
                  className="w-20 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100"
                />
                <span className="text-xs text-zinc-600">×</span>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="reps"
                  value={set.reps ?? ''}
                  onChange={(e) => onSetChange(i, 'reps', parseInputValue(e.target.value))}
                  className="w-16 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100"
                />
                {previousSet && <span className="text-xs text-zinc-600">last {previousSet}</span>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
