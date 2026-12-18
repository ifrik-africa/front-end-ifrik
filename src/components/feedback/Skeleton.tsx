// Lignes de chargement
import type { CSSProperties } from 'react'
import './Skeleton.css'

export function Skeleton({ width, height }: { width?: string; height?: number }) {
  const style: CSSProperties = { width, height }
  return <span className="skeleton" style={style} aria-hidden="true" />
}

/** bloc de chargement pour une carte ou une liste */
export function SkeletonBlock({ lines = 4 }: { lines?: number }) {
  return (
    <div className="skeleton-block" role="status" aria-label="Chargement">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={`${90 - ((i * 17) % 40)}%`} />
      ))}
    </div>
  )
}
