import { useEffect, useState } from 'react'
import { PATTERNS, type EquipmentDrawing, type PatternKey, type Pose, type Pt } from '../data/visualPatterns'

const DUR = '1.4s'
const KEY_TIMES = '0;0.5;1'
const SPLINE = '0.45 0 0.55 1'
const KEY_SPLINES = `${SPLINE};${SPLINE}`

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])
  return reduced
}

/** Loops a numeric attribute between its A and B value (and back), or renders the static B value. */
function AnimatedNumber({ attributeName, a, b, animate }: { attributeName: string; a: number; b: number; animate: boolean }) {
  if (!animate) return null
  return (
    <animate
      attributeName={attributeName}
      values={`${a};${b};${a}`}
      dur={DUR}
      keyTimes={KEY_TIMES}
      calcMode="spline"
      keySplines={KEY_SPLINES}
      repeatCount="indefinite"
    />
  )
}

function pointsStr(pts: Pt[]): string {
  return pts.map((p) => `${p.x},${p.y}`).join(' ')
}

function AnimatedPolyline({ a, b, animate }: { a: Pt[]; b: Pt[]; animate: boolean }) {
  const pa = pointsStr(a)
  const pb = pointsStr(b)
  return (
    <polyline points={animate ? pa : pb} fill="none" stroke="currentColor" strokeWidth={3}>
      {animate && (
        <animate
          attributeName="points"
          values={`${pa};${pb};${pa}`}
          dur={DUR}
          keyTimes={KEY_TIMES}
          calcMode="spline"
          keySplines={KEY_SPLINES}
          repeatCount="indefinite"
        />
      )}
    </polyline>
  )
}

function resolvedArmB(pose: Pose) {
  return { hand: pose.handB ?? pose.neck, elbow: pose.elbowB ?? pose.neck }
}

function resolvedLegB(pose: Pose) {
  return { knee: pose.kneeB ?? pose.hip, foot: pose.footB ?? pose.hip }
}

function Figure({ poseA, poseB, animate }: { poseA: Pose; poseB: Pose; animate: boolean }) {
  const armBA = resolvedArmB(poseA)
  const armBB = resolvedArmB(poseB)
  const hasArmB = Boolean(poseA.handB || poseB.handB)
  const legBA = resolvedLegB(poseA)
  const legBB = resolvedLegB(poseB)
  const hasLegB = Boolean(poseA.kneeB || poseB.kneeB)

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <circle r={5.5} fill="none" stroke="currentColor" strokeWidth={3} cx={animate ? poseA.head.x : poseB.head.x} cy={animate ? poseA.head.y : poseB.head.y}>
        <AnimatedNumber attributeName="cx" a={poseA.head.x} b={poseB.head.x} animate={animate} />
        <AnimatedNumber attributeName="cy" a={poseA.head.y} b={poseB.head.y} animate={animate} />
      </circle>
      <AnimatedPolyline
        a={[poseA.handF, poseA.elbowF, poseA.neck, poseA.hip]}
        b={[poseB.handF, poseB.elbowF, poseB.neck, poseB.hip]}
        animate={animate}
      />
      {hasArmB && (
        <AnimatedPolyline a={[armBA.hand, armBA.elbow, poseA.neck]} b={[armBB.hand, armBB.elbow, poseB.neck]} animate={animate} />
      )}
      <AnimatedPolyline
        a={[poseA.hip, poseA.kneeF, poseA.footF]}
        b={[poseB.hip, poseB.kneeF, poseB.footF]}
        animate={animate}
      />
      {hasLegB && (
        <AnimatedPolyline a={[poseA.hip, legBA.knee, legBA.foot]} b={[poseB.hip, legBB.knee, legBB.foot]} animate={animate} />
      )}
    </g>
  )
}

function EquipmentShape({ kind, pose }: { kind: EquipmentDrawing; pose: Pose }) {
  const h = pose.handF
  switch (kind) {
    case 'barbell':
    case 'bar': {
      const dx = pose.handB ? pose.handB.x - h.x : 24
      const dy = pose.handB ? pose.handB.y - h.y : 0
      const len = Math.hypot(dx, dy) || 24
      const ux = dx / len
      const uy = dy / len
      const x1 = h.x - ux * 14
      const y1 = h.y - uy * 14
      const x2 = (pose.handB ? pose.handB.x : h.x) + ux * 14
      const y2 = (pose.handB ? pose.handB.y : h.y) + uy * 14
      return (
        <g stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
          <line x1={x1} y1={y1} x2={x2} y2={y2} />
          <circle cx={x1} cy={y1} r={4} fill="currentColor" />
          <circle cx={x2} cy={y2} r={4} fill="currentColor" />
        </g>
      )
    }
    case 'dumbbell':
      return (
        <g stroke="currentColor" strokeWidth={2} fill="none">
          <circle cx={h.x - 4} cy={h.y} r={2.6} />
          <circle cx={h.x + 4} cy={h.y} r={2.6} />
          <line x1={h.x - 2} y1={h.y} x2={h.x + 2} y2={h.y} strokeWidth={2.5} />
        </g>
      )
    case 'kettlebell':
      return (
        <g stroke="currentColor" strokeWidth={2} fill="none">
          <path d={`M ${h.x - 4} ${h.y} a 4 4 0 0 1 8 0`} />
          <circle cx={h.x} cy={h.y + 6} r={6} />
        </g>
      )
    case 'bench':
      return <rect x={pose.hip.x - 20} y={pose.hip.y + 10} width={48} height={6} rx={1.5} fill="currentColor" opacity={0.5} />
    case 'box':
      return <rect x={pose.footF.x - 6} y={pose.footF.y - 14} width={22} height={14} fill="none" stroke="currentColor" strokeWidth={2} opacity={0.6} />
    case 'none':
    default:
      return null
  }
}

/** Cable/band lines keep one end anchored to a fixed point and only move the hand end. */
function EquipmentAnchored({ kind, poseA, poseB, animate }: { kind: 'cable' | 'band'; poseA: Pose; poseB: Pose; animate: boolean }) {
  const anchorSide = poseB.handF.x > 60 ? 118 : 2
  const anchor: Pt = { x: anchorSide, y: Math.max(4, poseB.handF.y - 20) }
  if (kind === 'cable') {
    return (
      <line
        x1={anchor.x}
        y1={anchor.y}
        x2={animate ? poseA.handF.x : poseB.handF.x}
        y2={animate ? poseA.handF.y : poseB.handF.y}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeDasharray="2 3"
        opacity={0.7}
      >
        <AnimatedNumber attributeName="x2" a={poseA.handF.x} b={poseB.handF.x} animate={animate} />
        <AnimatedNumber attributeName="y2" a={poseA.handF.y} b={poseB.handF.y} animate={animate} />
      </line>
    )
  }
  const mid = (hx: number) => (anchor.x + hx) / 2
  const dA = `M ${anchor.x} ${anchor.y} Q ${mid(poseA.handF.x)} ${poseA.handF.y - 10} ${poseA.handF.x} ${poseA.handF.y}`
  const dB = `M ${anchor.x} ${anchor.y} Q ${mid(poseB.handF.x)} ${poseB.handF.y - 10} ${poseB.handF.x} ${poseB.handF.y}`
  return (
    <path d={animate ? dA : dB} fill="none" stroke="currentColor" strokeWidth={1.5} opacity={0.7}>
      {animate && (
        <animate
          attributeName="d"
          values={`${dA};${dB};${dA}`}
          dur={DUR}
          keyTimes={KEY_TIMES}
          calcMode="spline"
          keySplines={KEY_SPLINES}
          repeatCount="indefinite"
        />
      )}
    </path>
  )
}

function Equipment({ kind, poseA, poseB, animate }: { kind: EquipmentDrawing; poseA: Pose; poseB: Pose; animate: boolean }) {
  if (kind === 'none') return null
  if (kind === 'cable' || kind === 'band') {
    return <EquipmentAnchored kind={kind} poseA={poseA} poseB={poseB} animate={animate} />
  }
  if (!animate) return <EquipmentShape kind={kind} pose={poseB} />
  const dx = poseA.handF.x - poseB.handF.x
  const dy = poseA.handF.y - poseB.handF.y
  return (
    <g transform={`translate(${dx} ${dy})`}>
      <animateTransform
        attributeName="transform"
        type="translate"
        values={`${dx} ${dy};0 0;${dx} ${dy}`}
        dur={DUR}
        keyTimes={KEY_TIMES}
        calcMode="spline"
        keySplines={KEY_SPLINES}
        repeatCount="indefinite"
      />
      <EquipmentShape kind={kind} pose={poseB} />
    </g>
  )
}

interface ExerciseDiagramProps {
  pattern: PatternKey
  className?: string
}

export function ExerciseDiagram({ pattern, className }: ExerciseDiagramProps) {
  const def = PATTERNS[pattern]
  const reducedMotion = useReducedMotion()
  if (!def) return null
  const animate = !reducedMotion

  return (
    <svg viewBox="-10 -12 140 112" className={className} role="img" aria-label="Exercise movement diagram">
      <line x1={-10} y1={94} x2={130} y2={94} stroke="currentColor" strokeWidth={1} opacity={0.15} />
      <Figure poseA={def.poseA} poseB={def.poseB} animate={animate} />
      <Equipment kind={def.equipment} poseA={def.poseA} poseB={def.poseB} animate={animate} />
    </svg>
  )
}
