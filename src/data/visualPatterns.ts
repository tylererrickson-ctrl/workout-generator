/**
 * Simple two-pose stick-figure diagrams, one per movement pattern. Many exercises
 * share a pattern (see exerciseVisuals.ts) since the underlying motion is the same.
 *
 * Figures are drawn in a 0..120 x 0..100 viewBox, person facing right. Angles follow
 * standard SVG math (0deg = +x/right, 90deg = +y/down, since y grows downward).
 */

export interface Pt {
  x: number
  y: number
}

export interface Pose {
  head: Pt
  neck: Pt
  hip: Pt
  elbowF: Pt
  handF: Pt
  elbowB?: Pt
  handB?: Pt
  kneeF: Pt
  footF: Pt
  kneeB?: Pt
  footB?: Pt
}

export type EquipmentDrawing = 'barbell' | 'bar' | 'dumbbell' | 'bench' | 'cable' | 'band' | 'kettlebell' | 'box' | 'none'

export interface MovementPattern {
  poseA: Pose
  poseB: Pose
  equipment: EquipmentDrawing
  /** When true, poseA/poseB are drawn lying along the horizontal axis (affects the ground line). */
  lying?: boolean
}

const D2R = Math.PI / 180

function seg(origin: Pt, len: number, angleDeg: number): Pt {
  const r = angleDeg * D2R
  return { x: origin.x + len * Math.cos(r), y: origin.y + len * Math.sin(r) }
}

const UPPER_ARM = 13
const FOREARM = 13
const THIGH = 19
const SHIN = 19

// ---- Standing base ---------------------------------------------------------
const STAND_HEAD: Pt = { x: 60, y: 18 }
const STAND_NECK: Pt = { x: 60, y: 25 }
const STAND_HIP: Pt = { x: 60, y: 53 }

function standLegs(thighAngle: number, shinAngle: number) {
  const kneeF = seg(STAND_HIP, THIGH, thighAngle)
  const footF = seg(kneeF, SHIN, shinAngle)
  return { kneeF, footF }
}

function arm(shoulder: Pt, upperAngle: number, foreAngle: number) {
  const elbow = seg(shoulder, UPPER_ARM, upperAngle)
  const hand = seg(elbow, FOREARM, foreAngle)
  return { elbow, hand }
}

function standing(armUpperA: number, armForeA: number, legThighA = 92, legShinA = 88): Pose {
  const { elbow, hand } = arm(STAND_NECK, armUpperA, armForeA)
  const { kneeF, footF } = standLegs(legThighA, legShinA)
  return { head: STAND_HEAD, neck: STAND_NECK, hip: STAND_HIP, elbowF: elbow, handF: hand, kneeF, footF }
}

// ---- Lying base (on a bench/floor, head left, feet right) ------------------
const LIE_HEAD: Pt = { x: 24, y: 58 }
const LIE_NECK: Pt = { x: 33, y: 58 }
const LIE_HIP: Pt = { x: 68, y: 58 }
const LIE_KNEE: Pt = { x: 84, y: 50 }
const LIE_FOOT: Pt = { x: 96, y: 58 }

function lyingArm(upperAngle: number, foreAngle: number) {
  const elbow = seg(LIE_NECK, UPPER_ARM, upperAngle)
  const hand = seg(elbow, FOREARM, foreAngle)
  return { elbow, hand }
}

function lying(armUpperA: number, armForeA: number): Pose {
  const { elbow, hand } = lyingArm(armUpperA, armForeA)
  return { head: LIE_HEAD, neck: LIE_NECK, hip: LIE_HIP, elbowF: elbow, handF: hand, kneeF: LIE_KNEE, footF: LIE_FOOT }
}

// ---- Prone base (face down, floor) -----------------------------------------
const PRONE: Pose = {
  head: { x: 22, y: 50 },
  neck: { x: 32, y: 52 },
  hip: { x: 66, y: 54 },
  elbowF: { x: 44, y: 44 },
  handF: { x: 56, y: 40 },
  kneeF: { x: 82, y: 50 },
  footF: { x: 94, y: 56 },
}

export type PatternKey =
  | 'pushUp'
  | 'benchPress'
  | 'chestFly'
  | 'dip'
  | 'pullUp'
  | 'latPulldown'
  | 'bentRow'
  | 'seatedRow'
  | 'invertedRow'
  | 'bandPullApart'
  | 'superman'
  | 'kbSwing'
  | 'overheadPress'
  | 'lateralRaise'
  | 'frontRaise'
  | 'facePull'
  | 'pikePushUp'
  | 'curl'
  | 'tricepsPushdown'
  | 'overheadExtension'
  | 'skullCrusher'
  | 'squat'
  | 'legPress'
  | 'lunge'
  | 'splitSquat'
  | 'hinge'
  | 'nordicCurl'
  | 'legCurl'
  | 'hipThrust'
  | 'gluteKickback'
  | 'hipAbduction'
  | 'stepUp'
  | 'calfRaise'
  | 'plank'
  | 'sidePlank'
  | 'crunch'
  | 'legRaise'
  | 'coreRotate'
  | 'pallofPress'
  | 'mountainClimber'
  | 'burpee'
  | 'thruster'
  | 'cleanPress'
  | 'bearCrawl'

export const PATTERNS: Record<PatternKey, MovementPattern> = {
  pushUp: {
    poseA: { ...PRONE, elbowF: { x: 46, y: 36 }, handF: { x: 46, y: 56 } },
    poseB: { ...PRONE, head: { x: 20, y: 30 }, neck: { x: 31, y: 34 }, hip: { x: 66, y: 40 }, elbowF: { x: 44, y: 24 }, handF: { x: 46, y: 50 } },
    equipment: 'none',
  },
  benchPress: {
    poseA: lying(-95, -95),
    poseB: lying(-95, -170),
    equipment: 'barbell',
  },
  chestFly: {
    poseA: lying(-100, 10),
    poseB: lying(-95, -175),
    equipment: 'dumbbell',
  },
  dip: {
    poseA: standing(150, 60, 70, 150),
    poseB: standing(160, 140, 92, 88),
    equipment: 'bench',
  },
  pullUp: {
    poseA: {
      head: { x: 60, y: 40 },
      neck: { x: 60, y: 47 },
      hip: { x: 60, y: 70 },
      elbowF: { x: 53, y: 25 },
      handF: { x: 48, y: 10 },
      kneeF: { x: 60, y: 84 },
      footF: { x: 60, y: 95 },
    },
    poseB: {
      head: { x: 60, y: 22 },
      neck: { x: 60, y: 29 },
      hip: { x: 60, y: 52 },
      elbowF: { x: 53, y: 16 },
      handF: { x: 48, y: 10 },
      kneeF: { x: 60, y: 70 },
      footF: { x: 60, y: 86 },
    },
    equipment: 'none',
  },
  latPulldown: {
    poseA: standing(-85, -170, 95, 110),
    poseB: standing(100, 70, 95, 110),
    equipment: 'cable',
  },
  bentRow: {
    poseA: {
      head: { x: 24, y: 40 },
      neck: { x: 33, y: 44 },
      hip: { x: 62, y: 52 },
      elbowF: { x: 38, y: 58 },
      handF: { x: 38, y: 74 },
      kneeF: { x: 80, y: 60 },
      footF: { x: 92, y: 60 },
    },
    poseB: {
      head: { x: 24, y: 40 },
      neck: { x: 33, y: 44 },
      hip: { x: 62, y: 52 },
      elbowF: { x: 46, y: 50 },
      handF: { x: 40, y: 48 },
      kneeF: { x: 80, y: 60 },
      footF: { x: 92, y: 60 },
    },
    equipment: 'barbell',
  },
  seatedRow: {
    poseA: standing(-5, 20, 95, 75),
    poseB: standing(170, 150, 95, 75),
    equipment: 'cable',
  },
  invertedRow: {
    poseA: {
      head: { x: 20, y: 62 },
      neck: { x: 30, y: 60 },
      hip: { x: 64, y: 50 },
      elbowF: { x: 38, y: 38 },
      handF: { x: 36, y: 20 },
      kneeF: { x: 82, y: 46 },
      footF: { x: 94, y: 50 },
    },
    poseB: {
      head: { x: 24, y: 42 },
      neck: { x: 32, y: 42 },
      hip: { x: 64, y: 44 },
      elbowF: { x: 34, y: 30 },
      handF: { x: 36, y: 20 },
      kneeF: { x: 82, y: 42 },
      footF: { x: 94, y: 46 },
    },
    equipment: 'bar',
  },
  bandPullApart: {
    poseA: standing(-80, 10, 92, 88),
    poseB: { ...standing(-80, 10, 92, 88), handF: { x: 92, y: 24 }, elbowF: { x: 73, y: 22 }, handB: { x: 28, y: 24 } as Pt, elbowB: { x: 47, y: 22 } as Pt },
    equipment: 'band',
  },
  superman: {
    poseA: { ...PRONE, head: { x: 20, y: 52 }, handF: { x: 36, y: 56 }, elbowF: { x: 28, y: 54 }, kneeF: { x: 84, y: 54 }, footF: { x: 96, y: 54 } },
    poseB: { ...PRONE, head: { x: 16, y: 40 }, neck: { x: 28, y: 44 }, handF: { x: 30, y: 38 }, elbowF: { x: 24, y: 42 }, kneeF: { x: 86, y: 44 }, footF: { x: 98, y: 38 } },
    equipment: 'none',
  },
  kbSwing: {
    poseA: {
      head: { x: 22, y: 42 },
      neck: { x: 30, y: 46 },
      hip: { x: 58, y: 50 },
      elbowF: { x: 36, y: 60 },
      handF: { x: 34, y: 76 },
      kneeF: { x: 72, y: 66 },
      footF: { x: 80, y: 90 },
    },
    poseB: standing(-85, -5, 95, 85),
    equipment: 'kettlebell',
  },
  overheadPress: {
    poseA: standing(100, 160, 92, 88),
    poseB: standing(-85, -80, 92, 88),
    equipment: 'barbell',
  },
  lateralRaise: {
    poseA: standing(100, 110, 92, 88),
    poseB: standing(0, 5, 92, 88),
    equipment: 'dumbbell',
  },
  frontRaise: {
    poseA: standing(100, 110, 92, 88),
    poseB: standing(-10, -5, 92, 88),
    equipment: 'dumbbell',
  },
  facePull: {
    poseA: standing(-5, 10, 92, 88),
    poseB: standing(170, 150, 92, 88),
    equipment: 'cable',
  },
  pikePushUp: {
    poseA: {
      head: { x: 30, y: 60 },
      neck: { x: 38, y: 52 },
      hip: { x: 58, y: 30 },
      elbowF: { x: 38, y: 68 },
      handF: { x: 44, y: 86 },
      kneeF: { x: 72, y: 44 },
      footF: { x: 86, y: 86 },
    },
    poseB: {
      head: { x: 20, y: 78 },
      neck: { x: 32, y: 66 },
      hip: { x: 58, y: 30 },
      elbowF: { x: 32, y: 72 },
      handF: { x: 44, y: 86 },
      kneeF: { x: 72, y: 44 },
      footF: { x: 86, y: 86 },
    },
    equipment: 'none',
  },
  curl: {
    poseA: standing(100, 100, 92, 88),
    poseB: standing(100, 10, 92, 88),
    equipment: 'dumbbell',
  },
  tricepsPushdown: {
    poseA: standing(100, 10, 92, 88),
    poseB: standing(100, 100, 92, 88),
    equipment: 'cable',
  },
  overheadExtension: {
    poseA: standing(-85, -170, 92, 88),
    poseB: standing(-85, -70, 92, 88),
    equipment: 'dumbbell',
  },
  skullCrusher: {
    poseA: lying(-90, -175),
    poseB: lying(-90, -105),
    equipment: 'barbell',
  },
  squat: {
    poseA: standing(100, 100, 92, 88),
    poseB: standing(100, 100, 55, 130),
    equipment: 'barbell',
  },
  legPress: {
    poseA: {
      head: { x: 20, y: 48 },
      neck: { x: 30, y: 48 },
      hip: { x: 52, y: 48 },
      elbowF: { x: 30, y: 60 },
      handF: { x: 32, y: 72 },
      kneeF: { x: 66, y: 32 },
      footF: { x: 92, y: 40 },
    },
    poseB: {
      head: { x: 20, y: 48 },
      neck: { x: 30, y: 48 },
      hip: { x: 52, y: 48 },
      elbowF: { x: 30, y: 60 },
      handF: { x: 32, y: 72 },
      kneeF: { x: 78, y: 42 },
      footF: { x: 100, y: 40 },
    },
    equipment: 'box',
  },
  lunge: {
    poseA: standing(100, 100, 92, 88),
    poseB: {
      head: { x: 60, y: 18 },
      neck: { x: 60, y: 25 },
      hip: { x: 60, y: 53 },
      elbowF: { x: 55, y: 36 },
      handF: { x: 50, y: 46 },
      kneeF: { x: 76, y: 70 },
      footF: { x: 84, y: 90 },
      kneeB: { x: 48, y: 76 },
      footB: { x: 40, y: 92 },
    },
    equipment: 'dumbbell',
  },
  splitSquat: {
    poseA: {
      head: { x: 56, y: 18 },
      neck: { x: 56, y: 25 },
      hip: { x: 56, y: 50 },
      elbowF: { x: 51, y: 36 },
      handF: { x: 47, y: 46 },
      kneeF: { x: 68, y: 68 },
      footF: { x: 76, y: 90 },
      kneeB: { x: 40, y: 60 },
      footB: { x: 30, y: 44 },
    },
    poseB: {
      head: { x: 56, y: 28 },
      neck: { x: 56, y: 35 },
      hip: { x: 56, y: 62 },
      elbowF: { x: 51, y: 46 },
      handF: { x: 47, y: 56 },
      kneeF: { x: 70, y: 80 },
      footF: { x: 76, y: 90 },
      kneeB: { x: 44, y: 72 },
      footB: { x: 30, y: 44 },
    },
    equipment: 'bench',
  },
  hinge: {
    poseA: standing(100, 100, 92, 88),
    poseB: {
      head: { x: 20, y: 42 },
      neck: { x: 30, y: 46 },
      hip: { x: 62, y: 50 },
      elbowF: { x: 35, y: 58 },
      handF: { x: 34, y: 74 },
      kneeF: { x: 76, y: 66 },
      footF: { x: 84, y: 90 },
    },
    equipment: 'barbell',
  },
  nordicCurl: {
    poseA: {
      head: { x: 60, y: 24 },
      neck: { x: 60, y: 31 },
      hip: { x: 60, y: 55 },
      elbowF: { x: 54, y: 40 },
      handF: { x: 50, y: 50 },
      kneeF: { x: 60, y: 74 },
      footF: { x: 68, y: 90 },
    },
    poseB: {
      head: { x: 34, y: 52 },
      neck: { x: 44, y: 50 },
      hip: { x: 60, y: 55 },
      elbowF: { x: 40, y: 60 },
      handF: { x: 34, y: 66 },
      kneeF: { x: 60, y: 74 },
      footF: { x: 68, y: 90 },
    },
    equipment: 'none',
  },
  legCurl: {
    poseA: { ...PRONE, kneeF: { x: 82, y: 50 }, footF: { x: 94, y: 56 } },
    poseB: { ...PRONE, kneeF: { x: 82, y: 50 }, footF: { x: 86, y: 28 } },
    equipment: 'band',
  },
  hipThrust: {
    poseA: lying(10, 15),
    poseB: { ...lying(10, 15), hip: { x: 68, y: 40 }, kneeF: { x: 84, y: 40 } },
    equipment: 'barbell',
  },
  gluteKickback: {
    poseA: {
      head: { x: 22, y: 36 },
      neck: { x: 32, y: 38 },
      hip: { x: 60, y: 44 },
      elbowF: { x: 30, y: 52 },
      handF: { x: 28, y: 66 },
      kneeF: { x: 78, y: 58 },
      footF: { x: 78, y: 78 },
    },
    poseB: {
      head: { x: 22, y: 36 },
      neck: { x: 32, y: 38 },
      hip: { x: 60, y: 44 },
      elbowF: { x: 30, y: 52 },
      handF: { x: 28, y: 66 },
      kneeF: { x: 88, y: 44 },
      footF: { x: 102, y: 36 },
    },
    equipment: 'cable',
  },
  hipAbduction: {
    poseA: standing(100, 100, 92, 88),
    poseB: { ...standing(100, 100, 92, 88), kneeF: { x: 82, y: 66 }, footF: { x: 98, y: 72 } },
    equipment: 'band',
  },
  stepUp: {
    poseA: { ...standing(100, 100, 92, 88), kneeF: { x: 72, y: 56 }, footF: { x: 84, y: 60 } },
    poseB: standing(100, 100, 92, 88),
    equipment: 'box',
  },
  calfRaise: {
    poseA: standing(100, 100, 92, 88),
    poseB: { ...standing(100, 100, 92, 88), footF: { x: 60, y: 88 } },
    equipment: 'none',
  },
  plank: {
    poseA: { ...PRONE },
    poseB: { ...PRONE },
    equipment: 'none',
  },
  sidePlank: {
    poseA: {
      head: { x: 20, y: 44 },
      neck: { x: 30, y: 46 },
      hip: { x: 62, y: 50 },
      elbowF: { x: 32, y: 66 },
      handF: { x: 32, y: 66 },
      kneeF: { x: 86, y: 52 },
      footF: { x: 98, y: 54 },
    },
    poseB: {
      head: { x: 20, y: 44 },
      neck: { x: 30, y: 46 },
      hip: { x: 62, y: 50 },
      elbowF: { x: 32, y: 66 },
      handF: { x: 32, y: 66 },
      kneeF: { x: 86, y: 52 },
      footF: { x: 98, y: 54 },
      handB: { x: 50, y: 20 },
      elbowB: { x: 48, y: 34 },
    },
    equipment: 'none',
  },
  crunch: {
    poseA: { head: { x: 20, y: 60 }, neck: { x: 30, y: 60 }, hip: { x: 58, y: 60 }, elbowF: { x: 24, y: 50 }, handF: { x: 22, y: 60 }, kneeF: { x: 72, y: 46 }, footF: { x: 84, y: 60 } },
    poseB: { head: { x: 34, y: 44 }, neck: { x: 40, y: 50 }, hip: { x: 58, y: 60 }, elbowF: { x: 30, y: 40 }, handF: { x: 30, y: 46 }, kneeF: { x: 72, y: 46 }, footF: { x: 84, y: 60 } },
    equipment: 'none',
  },
  legRaise: {
    poseA: {
      head: { x: 60, y: 22 },
      neck: { x: 60, y: 29 },
      hip: { x: 60, y: 52 },
      elbowF: { x: 53, y: 16 },
      handF: { x: 48, y: 10 },
      kneeF: { x: 60, y: 70 },
      footF: { x: 60, y: 88 },
    },
    poseB: {
      head: { x: 60, y: 22 },
      neck: { x: 60, y: 29 },
      hip: { x: 60, y: 52 },
      elbowF: { x: 53, y: 16 },
      handF: { x: 48, y: 10 },
      kneeF: { x: 72, y: 44 },
      footF: { x: 84, y: 42 },
    },
    equipment: 'none',
  },
  coreRotate: {
    poseA: { ...standing(170, 150, 92, 88), hip: { x: 55, y: 53 } },
    poseB: { ...standing(-10, -5, 92, 88), hip: { x: 65, y: 53 } },
    equipment: 'cable',
  },
  pallofPress: {
    poseA: standing(100, 100, 92, 88),
    poseB: standing(0, 5, 92, 88),
    equipment: 'band',
  },
  mountainClimber: {
    poseA: { ...PRONE, kneeF: { x: 60, y: 50 }, footF: { x: 56, y: 60 } },
    poseB: { ...PRONE, kneeF: { x: 84, y: 50 }, footF: { x: 96, y: 56 } },
    equipment: 'none',
  },
  burpee: {
    poseA: { ...PRONE, kneeF: { x: 82, y: 50 }, footF: { x: 94, y: 56 } },
    poseB: {
      head: { x: 60, y: 14 },
      neck: { x: 60, y: 21 },
      hip: { x: 60, y: 46 },
      elbowF: { x: 54, y: 4 },
      handF: { x: 48, y: -6 },
      kneeF: { x: 60, y: 64 },
      footF: { x: 60, y: 84 },
    },
    equipment: 'none',
  },
  thruster: {
    poseA: standing(100, 160, 55, 130),
    poseB: standing(-85, -80, 92, 88),
    equipment: 'dumbbell',
  },
  cleanPress: {
    poseA: {
      head: { x: 24, y: 42 },
      neck: { x: 32, y: 46 },
      hip: { x: 60, y: 50 },
      elbowF: { x: 36, y: 58 },
      handF: { x: 34, y: 74 },
      kneeF: { x: 76, y: 60 },
      footF: { x: 84, y: 88 },
    },
    poseB: standing(-85, -80, 92, 88),
    equipment: 'kettlebell',
  },
  bearCrawl: {
    poseA: { ...PRONE, head: { x: 18, y: 42 }, neck: { x: 30, y: 46 }, hip: { x: 64, y: 50 }, elbowF: { x: 42, y: 36 }, handF: { x: 50, y: 70 }, kneeF: { x: 80, y: 60 }, footF: { x: 90, y: 72 } },
    poseB: { ...PRONE, head: { x: 24, y: 42 }, neck: { x: 34, y: 46 }, hip: { x: 68, y: 50 }, elbowF: { x: 30, y: 70 }, handF: { x: 22, y: 72 }, kneeF: { x: 86, y: 44 }, footF: { x: 98, y: 70 } },
    equipment: 'none',
  },
}
