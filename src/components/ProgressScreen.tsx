import { useState } from 'react'
import { loadWorkoutLogs } from '../lib/storage'
import { hasLoggedData, topWeight } from '../lib/workoutLog'
import type { LoggedSet } from '../types'

interface ExerciseHistory {
  exerciseId: string
  exerciseName: string
  entries: { date: number; sets: LoggedSet[] }[]
}

function buildHistory(): ExerciseHistory[] {
  const byExercise = new Map<string, ExerciseHistory>()

  for (const log of loadWorkoutLogs()) {
    for (const ex of log.exercises) {
      if (!hasLoggedData(ex.sets)) continue
      const existing = byExercise.get(ex.exerciseId)
      const entry = { date: log.date, sets: ex.sets }
      if (existing) {
        existing.entries.push(entry)
      } else {
        byExercise.set(ex.exerciseId, { exerciseId: ex.exerciseId, exerciseName: ex.exerciseName, entries: [entry] })
      }
    }
  }

  return [...byExercise.values()]
    .map((history) => ({ ...history, entries: history.entries.sort((a, b) => b.date - a.date) }))
    .sort((a, b) => b.entries[0].date - a.entries[0].date)
}

function formatSets(sets: LoggedSet[]): string {
  return sets
    .filter((s) => s.weight != null || s.reps != null)
    .map((s) => `${s.weight ?? '-'}×${s.reps ?? '-'}`)
    .join(', ')
}

interface ProgressScreenProps {
  onBack: () => void
}

export function ProgressScreen({ onBack }: ProgressScreenProps) {
  const [history] = useState(buildHistory)

  return (
    <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-100">Progress</h1>
        <button type="button" onClick={onBack} className="text-xs font-medium text-emerald-400">
          Back to Generator
        </button>
      </div>
      <p className="mt-1 text-sm text-zinc-400">Weights and reps you've logged after a workout.</p>

      {history.length === 0 && (
        <p className="mt-6 text-sm text-zinc-400">
          No logged sets yet. Generate a workout, tap "Log Workout," and record your weights and reps to start
          tracking progress here.
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3 pb-2">
        {history.map(({ exerciseId, exerciseName, entries }) => {
          const latestTop = topWeight(entries[0].sets)
          const previousTop = entries[1] ? topWeight(entries[1].sets) : null
          const delta = previousTop != null ? latestTop - previousTop : null

          return (
            <div key={exerciseId} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="font-semibold text-zinc-100">{exerciseName}</div>
                {delta != null && delta !== 0 && (
                  <span
                    className={`shrink-0 text-xs font-medium ${delta > 0 ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {delta > 0 ? '+' : ''}
                    {delta} lbs top set
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-col gap-1">
                {entries.slice(0, 6).map((entry, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 text-sm">
                    <span className="shrink-0 text-zinc-500">{new Date(entry.date).toLocaleDateString()}</span>
                    <span className="text-right text-zinc-300">{formatSets(entry.sets)}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
