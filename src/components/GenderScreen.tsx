import { GENDERS, type Gender } from '../types'

interface GenderScreenProps {
  selected: Gender | null
  onChange: (gender: Gender | null) => void
  onNext: () => void
  onBack: () => void
}

export function GenderScreen({ selected, onChange, onNext, onBack }: GenderScreenProps) {
  return (
    <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
      <h1 className="text-xl font-semibold text-zinc-100">Who's training?</h1>
      <p className="mt-1 text-sm text-zinc-400">Optional — tailors which exercises show up.</p>

      <div className="mt-5 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-pressed={selected === null}
          className={[
            'rounded-xl border px-4 py-3 text-left transition-colors',
            selected === null ? 'border-emerald-500 bg-emerald-500/15' : 'border-zinc-700 bg-zinc-900',
          ].join(' ')}
        >
          <div className={selected === null ? 'font-semibold text-emerald-300' : 'font-semibold text-zinc-100'}>
            No preference
          </div>
        </button>
        {GENDERS.map(({ value, label }) => {
          const isActive = selected === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              aria-pressed={isActive}
              className={[
                'rounded-xl border px-4 py-3 text-left transition-colors',
                isActive ? 'border-emerald-500 bg-emerald-500/15' : 'border-zinc-700 bg-zinc-900',
              ].join(' ')}
            >
              <div className={isActive ? 'font-semibold text-emerald-300' : 'font-semibold text-zinc-100'}>
                {label}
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
          onClick={onNext}
          className="flex-1 rounded-xl bg-emerald-500 py-3.5 text-base font-semibold text-white"
        >
          Next
        </button>
      </div>
    </div>
  )
}
