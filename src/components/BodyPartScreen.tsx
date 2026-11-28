import { BODY_PARTS, type BodyPart } from '../types'

/** Common training pairings offered as one-tap shortcuts that select both body parts at once. */
const BODY_PART_COMBOS: { label: string; parts: BodyPart[] }[] = [
  { label: 'Glutes + Hamstrings', parts: ['glutes', 'hamstrings'] },
]

interface BodyPartScreenProps {
  selected: BodyPart[]
  onChange: (selected: BodyPart[]) => void
  onNext: () => void
}

export function BodyPartScreen({ selected, onChange, onNext }: BodyPartScreenProps) {
  const toggle = (part: BodyPart) => {
    onChange(selected.includes(part) ? selected.filter((p) => p !== part) : [...selected, part])
  }

  const toggleCombo = (parts: BodyPart[]) => {
    const isActive = parts.every((p) => selected.includes(p))
    if (isActive) {
      onChange(selected.filter((p) => !parts.includes(p)))
    } else {
      onChange([...selected.filter((p) => !parts.includes(p)), ...parts])
    }
  }

  return (
    <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
      <h1 className="text-xl font-semibold text-zinc-100">Target body parts</h1>
      <p className="mt-1 text-sm text-zinc-400">Pick one or more. You can change this later.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {BODY_PARTS.map(({ value, label }) => {
          const isActive = selected.includes(value)
          return (
            <button
              key={value}
              type="button"
              onClick={() => toggle(value)}
              aria-pressed={isActive}
              className={[
                'rounded-full border px-4 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-300',
              ].join(' ')}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {BODY_PART_COMBOS.map(({ label, parts }) => {
          const isActive = parts.every((p) => selected.includes(p))
          return (
            <button
              key={label}
              type="button"
              onClick={() => toggleCombo(parts)}
              aria-pressed={isActive}
              className={[
                'rounded-full border border-dashed px-4 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                  : 'border-zinc-600 bg-zinc-900 text-zinc-400',
              ].join(' ')}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div className="mt-auto pt-8">
        <button
          type="button"
          disabled={selected.length === 0}
          onClick={onNext}
          className="w-full rounded-xl bg-emerald-500 py-3.5 text-base font-semibold text-white disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500"
        >
          Next
        </button>
      </div>
    </div>
  )
}
