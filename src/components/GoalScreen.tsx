import { TRAINING_GOALS, type TrainingGoal } from '../types'

const GOAL_DETAILS: Record<TrainingGoal, { summary: string; detail: string }> = {
  growth: {
    summary: 'Fewer, heavier sets taken close to failure, with long rest between them.',
    detail:
      "Modeled on Mike Mentzer's High-Intensity Training: 1-2 all-out sets per exercise in a 6-10 rep range instead of 3-4 moderate ones.",
  },
  endurance: {
    summary: 'Lighter weight, higher reps, short rest — builds muscular stamina.',
    detail: '15+ reps per set with brief rest between them, closer to conditioning than max-effort lifting.',
  },
}

interface GoalScreenProps {
  selected: TrainingGoal | null
  onChange: (goal: TrainingGoal) => void
  onNext: () => void
  onBack: () => void
}

export function GoalScreen({ selected, onChange, onNext, onBack }: GoalScreenProps) {
  return (
    <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
      <h1 className="text-xl font-semibold text-zinc-100">Training goal</h1>
      <p className="mt-1 text-sm text-zinc-400">Changes rep range, set count, and rest between sets.</p>

      <div className="mt-5 flex flex-col gap-3">
        {TRAINING_GOALS.map(({ value, label }) => {
          const isActive = selected === value
          const details = GOAL_DETAILS[value]
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              aria-pressed={isActive}
              className={[
                'rounded-xl border px-4 py-3.5 text-left transition-colors',
                isActive ? 'border-emerald-500 bg-emerald-500/15' : 'border-zinc-700 bg-zinc-900',
              ].join(' ')}
            >
              <div className={isActive ? 'font-semibold text-emerald-300' : 'font-semibold text-zinc-100'}>
                {label}
              </div>
              <div className="mt-1 text-sm text-zinc-300">{details.summary}</div>
              <div className="mt-1 text-xs text-zinc-500">{details.detail}</div>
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
          onClick={onNext}
          className="flex-1 rounded-xl bg-emerald-500 py-3.5 text-base font-semibold text-white disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500"
        >
          Next
        </button>
      </div>
    </div>
  )
}
