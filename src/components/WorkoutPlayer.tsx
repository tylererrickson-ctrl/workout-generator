import { useEffect, useRef, useState } from 'react'
import { EXERCISE_VISUALS } from '../data/exerciseVisuals'
import {
  emptySets,
  formatLoggedSet,
  parseInputValue,
  parseRestSeconds,
  parseSetCount,
  type PreviousPerformance,
} from '../lib/workoutLog'
import { playRestEnd, playRestStart, playSetStart, playWorkoutComplete, unlockAudio } from '../lib/sound'
import type { GeneratedWorkout, LoggedSet } from '../types'
import { ExerciseDiagram } from './ExerciseDiagram'

interface Step {
  exerciseIndex: number
  setIndex: number
}

function buildSteps(workout: GeneratedWorkout): Step[] {
  const steps: Step[] = []
  workout.exercises.forEach((we, exerciseIndex) => {
    const count = parseSetCount(we.sets)
    for (let setIndex = 0; setIndex < count; setIndex++) {
      steps.push({ exerciseIndex, setIndex })
    }
  })
  return steps
}

function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000))
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

type Phase = 'work' | 'rest' | 'done'

interface WorkoutPlayerProps {
  workout: GeneratedWorkout
  previousByExercise: Record<string, PreviousPerformance | null>
  onClose: () => void
  onFinish: (log: Record<string, LoggedSet[]>) => void
}

export function WorkoutPlayer({ workout, previousByExercise, onClose, onFinish }: WorkoutPlayerProps) {
  const steps = useRef(buildSteps(workout)).current
  const [stepIdx, setStepIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('work')
  const [paused, setPaused] = useState(false)
  const [, setTick] = useState(0)
  const [logDraft, setLogDraft] = useState<Record<string, LoggedSet[]>>(() => {
    const draft: Record<string, LoggedSet[]> = {}
    for (const we of workout.exercises) draft[we.exercise.id] = emptySets(parseSetCount(we.sets))
    return draft
  })

  const workStartedAtRef = useRef(Date.now())
  const restEndAtRef = useRef<number | null>(null)
  const restPausedRemainingRef = useRef<number | null>(null)
  const restDurationMsRef = useRef(0)
  const sessionStartedAtRef = useRef(Date.now())
  const startedRef = useRef(false)

  // Kick off the very first set once, on mount (a real tap triggered this component, so audio is unlocked here).
  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    unlockAudio()
    playSetStart()
    workStartedAtRef.current = Date.now()
  }, [])

  const advanceAfterRest = () => {
    playRestEnd()
    setStepIdx((prev) => prev + 1)
    workStartedAtRef.current = Date.now()
    setPhase('work')
  }

  const checkRestExpiry = () => {
    if (phase === 'rest' && !paused && restEndAtRef.current != null && Date.now() >= restEndAtRef.current) {
      advanceAfterRest()
    } else {
      setTick((t) => t + 1)
    }
  }

  // Ticks the visible clock, and detects rest expiring even if a background tab throttled timers.
  useEffect(() => {
    if (phase === 'done') return
    const id = setInterval(checkRestExpiry, 200)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, paused])

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkRestExpiry()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, paused])

  const currentStep = steps[Math.min(stepIdx, steps.length - 1)]
  const currentExercise = workout.exercises[currentStep.exerciseIndex]
  const totalSetsForExercise = parseSetCount(currentExercise.sets)

  const finishSet = () => {
    const isLastStep = stepIdx >= steps.length - 1
    if (isLastStep) {
      setPhase('done')
      playWorkoutComplete()
      return
    }
    const restMs = parseRestSeconds(currentExercise.restSeconds) * 1000
    restDurationMsRef.current = restMs
    restEndAtRef.current = Date.now() + restMs
    restPausedRemainingRef.current = null
    setPaused(false)
    setPhase('rest')
    playRestStart()
  }

  const skipRest = () => advanceAfterRest()

  const updateLoggedSet = (exerciseId: string, setIndex: number, field: 'weight' | 'reps', value: number | null) => {
    setLogDraft((prev) => {
      const sets = [...(prev[exerciseId] ?? [])]
      sets[setIndex] = { ...sets[setIndex], [field]: value }
      return { ...prev, [exerciseId]: sets }
    })
  }

  const togglePause = () => {
    if (phase !== 'rest') return
    if (paused) {
      const remaining = restPausedRemainingRef.current ?? 0
      restEndAtRef.current = Date.now() + remaining
      setPaused(false)
    } else {
      const remaining = Math.max(0, (restEndAtRef.current ?? Date.now()) - Date.now())
      restPausedRemainingRef.current = remaining
      setPaused(true)
    }
  }

  const handleExit = () => {
    if (phase !== 'done') {
      const ok = window.confirm('Exit the guided workout? You can restart it anytime from the results screen.')
      if (!ok) return
    }
    onClose()
  }

  const elapsedWork = Date.now() - workStartedAtRef.current
  const restRemaining = paused
    ? (restPausedRemainingRef.current ?? 0)
    : Math.max(0, (restEndAtRef.current ?? Date.now()) - Date.now())
  const restProgressPct =
    restDurationMsRef.current > 0 ? Math.max(0, 100 - (restRemaining / restDurationMsRef.current) * 100) : 100
  const pattern = EXERCISE_VISUALS[currentExercise.exercise.id]
  const completedSet = logDraft[currentExercise.exercise.id]?.[currentStep.setIndex] ?? { weight: null, reps: null }
  const previousSetLabel = formatLoggedSet(previousByExercise[currentExercise.exercise.id]?.sets[currentStep.setIndex])

  const logInputRow = (
    <div className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3">
      <span className="shrink-0 text-xs text-zinc-500">
        Log set {currentStep.setIndex + 1}
        {previousSetLabel && <span className="text-zinc-600"> (last {previousSetLabel})</span>}
      </span>
      <input
        type="number"
        inputMode="decimal"
        placeholder="lbs"
        value={completedSet.weight ?? ''}
        onChange={(e) =>
          updateLoggedSet(currentExercise.exercise.id, currentStep.setIndex, 'weight', parseInputValue(e.target.value))
        }
        className="w-20 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100"
      />
      <span className="text-xs text-zinc-600">×</span>
      <input
        type="number"
        inputMode="numeric"
        placeholder="reps"
        value={completedSet.reps ?? ''}
        onChange={(e) =>
          updateLoggedSet(currentExercise.exercise.id, currentStep.setIndex, 'reps', parseInputValue(e.target.value))
        }
        className="w-16 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100"
      />
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-zinc-950">
      <div className="flex w-full max-w-md flex-col px-4 pb-6 pt-6">
        <div className="flex items-center justify-between">
          <button type="button" onClick={handleExit} className="text-sm font-medium text-zinc-400">
            Exit
          </button>
          {phase !== 'done' && (
            <div className="text-xs font-medium text-zinc-500">
              Exercise {currentStep.exerciseIndex + 1} of {workout.exercises.length}
            </div>
          )}
        </div>

        {phase === 'done' ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="text-2xl font-semibold text-zinc-100">Workout complete</div>
            <p className="mt-2 text-sm text-zinc-400">
              Total time {formatClock(Date.now() - sessionStartedAtRef.current)}
            </p>
            <p className="mt-4 text-xs text-zinc-500">Log your last set</p>
            <div className="mt-2 w-full">{logInputRow}</div>
            <button
              type="button"
              onClick={() => onFinish(logDraft)}
              className="mt-6 w-full rounded-xl bg-emerald-500 py-3.5 text-base font-semibold text-white"
            >
              Save & Finish
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full rounded-xl border border-zinc-700 py-3.5 text-base font-semibold text-zinc-200"
            >
              Discard & Close
            </button>
          </div>
        ) : (
          <>
            <div className="mt-4 flex flex-col items-center">
              {pattern && <ExerciseDiagram pattern={pattern} className="h-28 w-36 text-zinc-300" />}
              <div className="mt-2 text-lg font-semibold text-zinc-100">{currentExercise.exercise.name}</div>
              <div className="text-sm text-zinc-400">
                Set {currentStep.setIndex + 1} of {totalSetsForExercise} · {currentExercise.reps} reps
              </div>
              {previousSetLabel && <div className="mt-0.5 text-xs text-zinc-500">Last time: {previousSetLabel}</div>}
            </div>

            <div className="mt-8 flex flex-1 flex-col items-center justify-center">
              {phase === 'work' ? (
                <>
                  <div className="text-xs font-semibold uppercase tracking-wide text-emerald-400">Working set</div>
                  <div className="mt-2 text-5xl font-bold tabular-nums text-zinc-100">{formatClock(elapsedWork)}</div>
                </>
              ) : (
                <>
                  <div className="text-xs font-semibold uppercase tracking-wide text-amber-400">
                    {paused ? 'Rest (paused)' : 'Rest'}
                  </div>
                  <div className="mt-2 text-5xl font-bold tabular-nums text-zinc-100">{formatClock(restRemaining)}</div>
                  <div className="mt-4 h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-zinc-800">
                    <div className="h-full bg-amber-400 transition-[width]" style={{ width: `${restProgressPct}%` }} />
                  </div>
                  <div className="mt-5 w-full">{logInputRow}</div>
                </>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              {phase === 'work' ? (
                <button
                  type="button"
                  onClick={finishSet}
                  className="w-full rounded-xl bg-emerald-500 py-4 text-base font-semibold text-white"
                >
                  Finish Set
                </button>
              ) : (
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={togglePause}
                    className="flex-1 rounded-xl border border-zinc-700 py-3.5 text-base font-semibold text-zinc-200"
                  >
                    {paused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={skipRest}
                    className="flex-1 rounded-xl bg-emerald-500 py-3.5 text-base font-semibold text-white"
                  >
                    Skip Rest
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
