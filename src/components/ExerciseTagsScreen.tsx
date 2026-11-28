import { useState } from 'react'
import { EXERCISES } from '../data/exercises'
import { effectiveGenderTag, tagKey } from '../lib/exerciseGenderTags'
import { loadExerciseGenderTags, saveExerciseGenderTag } from '../lib/storage'
import { BODY_PARTS, type Exercise, type Gender } from '../types'

const TAG_OPTIONS: { value: Gender | null; label: string }[] = [
  { value: null, label: 'No pref' },
  { value: 'male', label: 'Men' },
  { value: 'female', label: 'Women' },
]

// Several ids share a name across body-part categories (e.g. "Kettlebell Swing" under
// both Back and Full Body) since they're the same movement offered for different
// targets. Show one row per name so a single tap tags every one of them at once.
const UNIQUE_BY_NAME = (() => {
  const seen = new Set<string>()
  return EXERCISES.filter((ex) => {
    if (seen.has(ex.name)) return false
    seen.add(ex.name)
    return true
  })
})()

interface ExerciseTagsScreenProps {
  onBack: () => void
}

export function ExerciseTagsScreen({ onBack }: ExerciseTagsScreenProps) {
  const [tags, setTags] = useState(() => loadExerciseGenderTags())

  const setTag = (exercise: Exercise, value: Gender | null) => {
    const key = tagKey(exercise)
    saveExerciseGenderTag(key, value)
    setTags((prev) => ({ ...prev, [key]: value }))
  }

  const groups = BODY_PARTS.map(({ value, label }) => ({
    label,
    exercises: UNIQUE_BY_NAME.filter((ex) => ex.primaryMuscles[0] === value),
  })).filter((g) => g.exercises.length > 0)

  return (
    <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-100">Exercise gender tags</h1>
        <button type="button" onClick={onBack} className="text-xs font-medium text-emerald-400">
          Back
        </button>
      </div>
      <p className="mt-1 text-sm text-zinc-400">
        Hide an exercise whenever Men or Women is picked on the Gender step. "No pref" shows it for everyone.
      </p>

      <div className="mt-4 flex flex-col gap-5 overflow-y-auto pb-2">
        {groups.map(({ label, exercises }) => (
          <div key={label}>
            <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</div>
            <div className="mt-2 flex flex-col gap-2">
              {exercises.map((exercise) => {
                const current = effectiveGenderTag(exercise, tags)
                return (
                  <div
                    key={exercise.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5"
                  >
                    <span className="text-sm text-zinc-200">{exercise.name}</span>
                    <div className="flex shrink-0 gap-1">
                      {TAG_OPTIONS.map((option) => {
                        const isActive = current === option.value
                        return (
                          <button
                            key={option.label}
                            type="button"
                            onClick={() => setTag(exercise, option.value)}
                            aria-pressed={isActive}
                            className={[
                              'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                              isActive
                                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                                : 'border-zinc-700 bg-zinc-950 text-zinc-400',
                            ].join(' ')}
                          >
                            {option.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
