import { WORKOUT_CONFIG, INTENSITY_ORDER } from '../data/config'
import { resolveDesiredExerciseCount } from '../lib/selectWorkout'
import type { BodyPart, Intensity, TrainingGoal } from '../types'

interface IntensityScreenProps {
  goal: TrainingGoal
  bodyParts: BodyPart[]
  selected: Intensity | null
  onChange: (intensity: Intensity) => void
  onGenerate: () => void
  onBack: () => void
}

export function IntensityScreen({ goal, bodyParts, selected, onChange, onGenerate, onBack }: IntensityScreenProps) {
  return (
    <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
      <h1 className="text-xl font-semibold text-zinc-100">Intensity</h1>
      <p className="mt-1 text-sm text-zinc-400">Controls volume, rest, and exercise difficulty.</p>
      {bodyParts.length > 1 && (
        <p className="mt-1 text-xs text-emerald-400">
          {bodyParts.length} body parts selected — exercise count scaled up so each gets full coverage (Core/Full
          Body get at least 2).
        </p>
      )}

      <div className="mt-5 flex flex-col gap-2.5">
        {INTENSITY_ORDER.map((level) => {
          const config = WORKOUT_CONFIG[goal][level]
          const exerciseCount = resolveDesiredExerciseCount(config.exerciseCount, bodyParts)
          const isActive = selected === level
          return (
            <button
              key={level}
              type="button"
              onClick={() => onChange(level)}
              aria-pressed={isActive}
              className={[
                'rounded-xl border px-4 py-3 text-left transition-colors',
                isActive ? 'border-emerald-500 bg-emerald-500/15' : 'border-zinc-700 bg-zinc-900',
              ].join(' ')}
            >
              <div className={isActive ? 'font-semibold text-emerald-300' : 'font-semibold text-zinc-100'}>
                {config.label}
              </div>
              <div className="mt-0.5 text-xs text-zinc-400">
                {exerciseCount} exercises · {config.sets[0]}
                {config.sets[0] !== config.sets[1] ? `-${config.sets[1]}` : ''} sets ×{' '}
                {config.reps[0]}-{config.reps[1]} reps · {config.restSeconds[0]}
                {config.restSeconds[0] !== config.restSeconds[1] ? `-${config.restSeconds[1]}` : ''}s rest
                {config.finisher ? ` · ${config.finisher} finisher` : ''}
              </div>
            </button>
          )
        })}
      </div>

      <div className="mt-auto flex gap-3 pt-8">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-zinc-700 px-5 py-3.5 text-base font-semibold text-zinc-300"
        >
          Back
        </button>
        <button
          type="button"
          disabled={!selected}
          onClick={onGenerate}
          className="flex-1 rounded-xl bg-emerald-500 py-3.5 text-base font-semibold text-white disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500"
        >
          Generate Workout
        </button>
      </div>
    </div>
  )
}
