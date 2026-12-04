import { useId } from 'react'
import type { Presentation } from '../data/menu.ts'

const HEIGHTS: Record<Presentation['id'], number> = { persona: 78, mediano: 98, grande: 120 }

/** Foto del pote si existe; si no, un dibujo escalado por tamano. */
export default function PoteImage({ presentation }: { presentation: Presentation }) {
  const gid = useId()
  if (presentation.image) {
    return <img className="pote-img" src={presentation.image} alt={presentation.name} />
  }
  const h = HEIGHTS[presentation.id]
  const w = Math.round(h * 0.92)
  const lidH = 16
  const bodyH = h - lidH
  return (
    <svg className="pote-svg" viewBox="0 0 140 140" role="img" aria-label={presentation.name}>
      <defs>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0" stopColor="#4577b8" />
          <stop offset="1" stopColor="#264a7e" />
        </linearGradient>
      </defs>
      <ellipse cx="70" cy="133" rx={w / 2 + 6} ry="5" fill="#14213d" opacity=".12" />
      <g transform={`translate(${70 - w / 2} ${130 - h})`}>
        <path d={`M2 ${lidH} H${w - 2} L${w - 9} ${h} H9 Z`} fill={`url(#${gid})`} />
        <rect x={w * 0.14} y={lidH + bodyH * 0.28} width={w * 0.72} height={bodyH * 0.38} rx="5" fill="#fff" />
        <text
          x={w / 2}
          y={lidH + bodyH * 0.28 + bodyH * 0.27}
          textAnchor="middle"
          fontFamily="Fraunces, serif"
          fontSize={bodyH * 0.24}
          fontWeight="800"
          fill="#4a8ac8"
        >
          BLU
        </text>
        <rect x="-4" y="0" width={w + 8} height={lidH} rx="6" fill="#5b88c6" />
        <rect x="2" y="3" width={w - 4} height="3" rx="1.5" fill="#fff" opacity=".4" />
      </g>
    </svg>
  )
}