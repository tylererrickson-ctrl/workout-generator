import { PATTERNS, type EquipmentDrawing, type PatternKey, type Pose } from '../data/visualPatterns'

function limbPoints(pose: Pose): string {
  return [pose.handF, pose.elbowF, pose.neck, pose.hip].map((p) => `${p.x},${p.y}`).join(' ')
}

function Figure({ pose, opacity, dashed }: { pose: Pose; opacity: number; dashed?: boolean }) {
  const dash = dashed ? '3 3' : undefined
  return (
    <g opacity={opacity} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={pose.head.x} cy={pose.head.y} r={5.5} fill="none" stroke="currentColor" strokeWidth={3} />
      <polyline points={limbPoints(pose)} fill="none" stroke="currentColor" strokeWidth={3} strokeDasharray={dash} />
      {pose.handB && pose.elbowB && (
        <polyline
          points={`${pose.handB.x},${pose.handB.y} ${pose.elbowB.x},${pose.elbowB.y} ${pose.neck.x},${pose.neck.y}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeDasharray={dash}
        />
      )}
      <polyline
        points={`${pose.hip.x},${pose.hip.y} ${pose.kneeF.x},${pose.kneeF.y} ${pose.footF.x},${pose.footF.y}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeDasharray={dash}
      />
      {pose.kneeB && pose.footB && (
        <polyline
          points={`${pose.hip.x},${pose.hip.y} ${pose.kneeB.x},${pose.kneeB.y} ${pose.footB.x},${pose.footB.y}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeDasharray={dash}
        />
      )}
    </g>
  )
}

function Equipment({ kind, pose }: { kind: EquipmentDrawing; pose: Pose }) {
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
    case 'cable':
      return (
        <line
          x1={h.x}
          y1={h.y}
          x2={h.x > 60 ? 118 : 2}
          y2={Math.max(4, h.y - 20)}
          stroke="currentColor"
          strokeWidth={1.5}
          strokeDasharray="2 3"
          opacity={0.7}
        />
      )
    case 'band':
      return (
        <path
          d={`M ${h.x > 60 ? 118 : 2} ${h.y} Q ${(h.x + (h.x > 60 ? 118 : 2)) / 2} ${h.y - 10} ${h.x} ${h.y}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          opacity={0.7}
        />
      )
    case 'none':
    default:
      return null
  }
}

interface ExerciseDiagramProps {
  pattern: PatternKey
  className?: string
}

export function ExerciseDiagram({ pattern, className }: ExerciseDiagramProps) {
  const def = PATTERNS[pattern]
  if (!def) return null
  return (
    <svg viewBox="-10 -12 140 112" className={className} role="img" aria-label="Exercise movement diagram">
      <line x1={-10} y1={94} x2={130} y2={94} stroke="currentColor" strokeWidth={1} opacity={0.15} />
      <Figure pose={def.poseA} opacity={0.35} dashed />
      <Figure pose={def.poseB} opacity={1} />
      <Equipment kind={def.equipment} pose={def.poseB} />
    </svg>
  )
}
