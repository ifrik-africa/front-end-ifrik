// En-tête de colonne triable (paramètre sort de l'API : champ,asc|desc)
import type { ReactNode } from 'react'

interface SortHeaderProps {
  field: string
  sort: string
  onSort: (sort: string) => void
  className?: string
  children: ReactNode
}

export function SortHeader({ field, sort, onSort, className, children }: SortHeaderProps) {
  const [current, dir] = sort.split(',')
  const active = current === field
  const ariaSort = active ? (dir === 'asc' ? 'ascending' : 'descending') : undefined
  const next = active && dir === 'desc' ? `${field},asc` : `${field},desc`

  return (
    <th className={className} aria-sort={ariaSort}>
      <button type="button" className="th-sort" onClick={() => onSort(next)}>
        {children}
      </button>
    </th>
  )
}
