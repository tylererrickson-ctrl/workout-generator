import type { PatternKey } from './visualPatterns'

/** Maps each exercise id to the movement-pattern diagram it shares with similar lifts. */
export const EXERCISE_VISUALS: Record<string, PatternKey> = {
  // Chest
  'push-up': 'pushUp',
  'incline-push-up': 'pushUp',
  'diamond-push-up': 'pushUp',
  'barbell-bench-press': 'benchPress',
  'dumbbell-bench-press': 'benchPress',
  'incline-dumbbell-press': 'benchPress',
  'smith-machine-bench-press': 'benchPress',
  'cable-chest-fly': 'chestFly',
  'dumbbell-chest-fly': 'chestFly',
  'dips-chest': 'dip',

  // Back
  'pull-up': 'pullUp',
  'chin-up': 'pullUp',
  'lat-pulldown': 'latPulldown',
  'bent-over-barbell-row': 'bentRow',
  'dumbbell-row': 'bentRow',
  'seated-cable-row': 'seatedRow',
  'inverted-row': 'invertedRow',
  'band-pull-apart': 'bandPullApart',
  superman: 'superman',
  'kettlebell-swing-back': 'kbSwing',

  // Shoulders
  'overhead-barbell-press': 'overheadPress',
  'dumbbell-shoulder-press': 'overheadPress',
  'smith-machine-shoulder-press': 'overheadPress',
  'kettlebell-press': 'overheadPress',
  'dumbbell-lateral-raise': 'lateralRaise',
  'cable-lateral-raise': 'lateralRaise',
  'band-lateral-raise': 'lateralRaise',
  'dumbbell-front-raise': 'frontRaise',
  'cable-face-pull': 'facePull',
  'pike-push-up': 'pikePushUp',

  // Biceps
  'barbell-curl': 'curl',
  'dumbbell-curl': 'curl',
  'hammer-curl': 'curl',
  'cable-curl': 'curl',
  'band-curl': 'curl',
  'kettlebell-curl': 'curl',

  // Triceps
  'triceps-bench-dip': 'dip',
  'close-grip-push-up': 'pushUp',
  'cable-triceps-pushdown': 'tricepsPushdown',
  'band-triceps-pushdown': 'tricepsPushdown',
  'overhead-dumbbell-extension': 'overheadExtension',
  'barbell-skull-crusher': 'skullCrusher',
  'kettlebell-tricep-extension': 'overheadExtension',

  // Quads
  'bodyweight-squat': 'squat',
  'barbell-back-squat': 'squat',
  'goblet-squat': 'squat',
  'kettlebell-goblet-squat': 'squat',
  'smith-machine-squat': 'squat',
  'leg-press': 'legPress',
  'single-leg-press': 'legPress',
  'bodyweight-lunge': 'lunge',
  'dumbbell-walking-lunge': 'lunge',
  'bulgarian-split-squat': 'splitSquat',

  // Hamstrings
  'barbell-romanian-deadlift': 'hinge',
  'dumbbell-romanian-deadlift': 'hinge',
  'kettlebell-deadlift': 'hinge',
  'single-leg-deadlift': 'hinge',
  'nordic-curl': 'nordicCurl',
  'band-leg-curl': 'legCurl',
  'cable-pull-through': 'hinge',

  // Glutes
  'glute-bridge': 'hipThrust',
  'barbell-hip-thrust': 'hipThrust',
  'dumbbell-hip-thrust': 'hipThrust',
  'kettlebell-swing-glutes': 'kbSwing',
  'cable-glute-kickback': 'gluteKickback',
  'band-hip-abduction': 'hipAbduction',
  'dumbbell-step-up': 'stepUp',

  // Calves
  'standing-calf-raise': 'calfRaise',
  'dumbbell-calf-raise': 'calfRaise',
  'smith-machine-calf-raise': 'calfRaise',
  'leg-press-calf-raise': 'calfRaise',
  'kettlebell-calf-raise': 'calfRaise',

  // Core
  plank: 'plank',
  'side-plank': 'sidePlank',
  crunch: 'crunch',
  'bicycle-crunch': 'crunch',
  'hanging-leg-raise': 'legRaise',
  'cable-woodchop': 'coreRotate',
  'dumbbell-russian-twist': 'coreRotate',
  'band-pallof-press': 'pallofPress',
  'mountain-climbers': 'mountainClimber',

  // Full body
  burpee: 'burpee',
  'kettlebell-swing-fullbody': 'kbSwing',
  'dumbbell-thruster': 'thruster',
  'barbell-thruster': 'thruster',
  'kettlebell-clean-and-press': 'cleanPress',
  'dumbbell-man-maker': 'burpee',
  'bear-crawl': 'bearCrawl',
}
