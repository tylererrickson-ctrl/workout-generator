import { BODY_PARTS, type BodyPart } from '../types'

type DisplayItem = { key: string; label: string; parts: BodyPart[] }

/**
 * Glutes and hamstrings are the posterior-chain pair most often trained together
 * (hip hinge movements hit both), so they're offered as a single combined selection
 * instead of two separate chips.
 */
const COMBINED_PARTS: BodyPart[] = ['glutes', 'hamstrings']

const DISPLAY_ITEMS: DisplayItem[] = (() => {
  const items: DisplayItem[] = []
  let comboInserted = false
  for (const { value, label } of BODY_PARTS) {
    if (COMBINED_PARTS.includes(value)) {
      if (!comboInserted) {
        items.push({ key: 'glutes-hamstrings', label: 'Glutes + Hamstrings', parts: COMBINED_PARTS })
        comboInserted = true
      }
      continue
    }
    items.push({ key: value, label, parts: [value] })
  }
  return items
})()

interface BodyPartScreenProps {
  selected: BodyPart[]
  onChange: (selected: BodyPart[]) => void
  onNext: () => void
}

export function BodyPartScreen({ selected, onChange, onNext }: BodyPartScreenProps) {
  const toggle = (parts: BodyPart[]) => {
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
        {DISPLAY_ITEMS.map(({ key, label, parts }) => {
          const isActive = parts.every((p) => selected.includes(p))
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggle(parts)}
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
