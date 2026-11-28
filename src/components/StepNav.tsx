const STEPS = ['Body Parts', 'Equipment', 'Gender', 'Goal', 'Intensity', 'Workout']

interface StepNavProps {
  current: number
  maxReached: number
  onJump: (step: number) => void
  onViewProgress: () => void
  onViewExerciseTags: () => void
}

export function StepNav({ current, maxReached, onJump, onViewProgress, onViewExerciseTags }: StepNavProps) {
  return (
    <div className="flex items-center gap-2 px-4 pt-4">
      <nav className="flex flex-1 gap-1" aria-label="Wizard steps">
        {STEPS.map((label, i) => {
          const isCurrent = i === current
          const isDone = i < current
          const isReachable = i <= maxReached
          return (
            <button
              key={label}
              type="button"
              disabled={!isReachable}
              onClick={() => onJump(i)}
              className={[
                'flex-1 rounded-full py-1.5 text-[11px] font-medium transition-colors',
                isCurrent
                  ? 'bg-emerald-500 text-white'
                  : isDone
                    ? 'bg-emerald-900/60 text-emerald-300'
                    : 'bg-zinc-800 text-zinc-500',
                isReachable && !isCurrent ? 'cursor-pointer hover:brightness-110' : '',
                !isReachable ? 'cursor-not-allowed' : '',
              ].join(' ')}
            >
              {label}
            </button>
          )
        })}
      </nav>
      <button
        type="button"
        onClick={onViewExerciseTags}
        className="shrink-0 text-[11px] font-medium text-zinc-400 hover:text-zinc-200"
      >
        Tags
      </button>
      <button
        type="button"
        onClick={onViewProgress}
        className="shrink-0 text-[11px] font-medium text-zinc-400 hover:text-zinc-200"
      >
        Progress
      </button>
    </div>
  )
}
