const STEPS = ['Body Parts', 'Equipment', 'Intensity', 'Workout']

interface StepNavProps {
  current: number
  maxReached: number
  onJump: (step: number) => void
}

export function StepNav({ current, maxReached, onJump }: StepNavProps) {
  return (
    <nav className="flex gap-1 px-4 pt-4" aria-label="Progress">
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
  )
}
