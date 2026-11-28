import { EQUIPMENT, type Equipment } from '../types'

interface EquipmentScreenProps {
  selected: Equipment[]
  onChange: (selected: Equipment[]) => void
  onNext: () => void
  onBack: () => void
}

export function EquipmentScreen({ selected, onChange, onNext, onBack }: EquipmentScreenProps) {
  const toggle = (item: Equipment) => {
    if (item === 'bodyweight') return // always available
    onChange(selected.includes(item) ? selected.filter((e) => e !== item) : [...selected, item])
  }

  return (
    <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
      <h1 className="text-xl font-semibold text-zinc-100">Available equipment</h1>
      <p className="mt-1 text-sm text-zinc-400">Bodyweight is always included.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {EQUIPMENT.map(({ value, label }) => {
          const isActive = selected.includes(value)
          const isLocked = value === 'bodyweight'
          return (
            <button
              key={value}
              type="button"
              disabled={isLocked}
              onClick={() => toggle(value)}
              aria-pressed={isActive}
              className={[
                'rounded-full border px-4 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-300',
                isLocked ? 'cursor-not-allowed opacity-80' : '',
              ].join(' ')}
            >
              {label}
              {isLocked ? ' ✓' : ''}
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
