import { useMemo, useState } from 'react'
import { BodyPartScreen } from './components/BodyPartScreen'
import { EquipmentScreen } from './components/EquipmentScreen'
import { ExerciseTagsScreen } from './components/ExerciseTagsScreen'
import { GenderScreen } from './components/GenderScreen'
import { GoalScreen } from './components/GoalScreen'
import { IntensityScreen } from './components/IntensityScreen'
import { ProgressScreen } from './components/ProgressScreen'
import { ResultsScreen } from './components/ResultsScreen'
import { StepNav } from './components/StepNav'
import { EXERCISES } from './data/exercises'
import { applyGenderTags } from './lib/exerciseGenderTags'
import { selectWorkout, swapExercise } from './lib/selectWorkout'
import { loadExerciseGenderTags, loadSelections, saveSelections, saveWorkout } from './lib/storage'
import type { GeneratedWorkout, Selections } from './types'

const DEFAULT_SELECTIONS: Selections = {
  bodyParts: [],
  equipment: ['bodyweight'],
  goal: null,
  intensity: null,
  gender: null,
}

function nextSeed(): number {
  return Math.floor(Math.random() * 1_000_000_000)
}

export default function App() {
  const [selections, setSelections] = useState<Selections>(() => loadSelections() ?? DEFAULT_SELECTIONS)
  const [step, setStep] = useState(0)
  const [maxReached, setMaxReached] = useState(0)
  const [workout, setWorkout] = useState<GeneratedWorkout | null>(null)
  const [view, setView] = useState<'generator' | 'progress' | 'exerciseTags'>('generator')
  const [genderTags, setGenderTags] = useState(() => loadExerciseGenderTags())

  const exercisePool = useMemo(() => applyGenderTags(EXERCISES, genderTags), [genderTags])

  const updateSelections = (patch: Partial<Selections>) => {
    setSelections((prev) => {
      const next = { ...prev, ...patch }
      saveSelections(next)
      return next
    })
  }

  const goTo = (target: number) => {
    setStep(target)
    setMaxReached((m) => Math.max(m, target))
  }

  const regenerateFromSelections = (): GeneratedWorkout | null => {
    if (!selections.intensity || !selections.goal) return null
    return selectWorkout(
      exercisePool,
      selections.bodyParts,
      selections.equipment,
      selections.goal,
      selections.intensity,
      selections.gender,
      nextSeed(),
    )
  }

  const generateWorkout = () => {
    const generated = regenerateFromSelections()
    if (!generated) return
    setWorkout(generated)
    goTo(5)
  }

  const regenerate = () => {
    const generated = regenerateFromSelections()
    if (generated) setWorkout(generated)
  }

  const swap = (exerciseId: string) => {
    if (!workout) return
    setWorkout(swapExercise(exercisePool, workout, exerciseId, nextSeed()))
  }

  const save = (name: string) => {
    if (!workout) return
    saveWorkout(workout, name)
  }

  const screen = useMemo(() => {
    switch (step) {
      case 0:
        return (
          <BodyPartScreen
            selected={selections.bodyParts}
            onChange={(bodyParts) => updateSelections({ bodyParts })}
            onNext={() => goTo(1)}
          />
        )
      case 1:
        return (
          <EquipmentScreen
            selected={selections.equipment}
            onChange={(equipment) => updateSelections({ equipment })}
            onNext={() => goTo(2)}
            onBack={() => goTo(0)}
          />
        )
      case 2:
        return (
          <GenderScreen
            selected={selections.gender}
            onChange={(gender) => updateSelections({ gender })}
            onNext={() => goTo(3)}
            onBack={() => goTo(1)}
          />
        )
      case 3:
        return (
          <GoalScreen
            selected={selections.goal}
            onChange={(goal) => updateSelections({ goal })}
            onNext={() => goTo(4)}
            onBack={() => goTo(2)}
          />
        )
      case 4:
        return selections.goal ? (
          <IntensityScreen
            goal={selections.goal}
            bodyParts={selections.bodyParts}
            selected={selections.intensity}
            onChange={(intensity) => updateSelections({ intensity })}
            onGenerate={generateWorkout}
            onBack={() => goTo(3)}
          />
        ) : null
      case 5:
        return workout ? (
          <ResultsScreen
            workout={workout}
            onRegenerate={regenerate}
            onSwap={swap}
            onSave={save}
            onEdit={() => goTo(0)}
          />
        ) : null
      default:
        return null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, selections, workout])

  const backToGenerator = () => {
    setGenderTags(loadExerciseGenderTags())
    setView('generator')
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-md flex-col bg-zinc-950">
      {view === 'progress' ? (
        <ProgressScreen onBack={() => setView('generator')} />
      ) : view === 'exerciseTags' ? (
        <ExerciseTagsScreen onBack={backToGenerator} />
      ) : (
        <>
          <StepNav
            current={step}
            maxReached={maxReached}
            onJump={goTo}
            onViewProgress={() => setView('progress')}
            onViewExerciseTags={() => setView('exerciseTags')}
          />
          {screen}
        </>
      )}
    </div>
  )
}
