// Pagination des listes (page commence à 0 côté API)
import { Icon } from '../brand/Icon'
import './Pager.css'

interface PagerProps {
  page: number
  totalPages: number
  totalElements: number
  size: number
  onPage: (page: number) => void
}

/** pages affichées autour de la page courante */
function visiblePages(page: number, total: number): (number | 'gap')[] {
  const pages = new Set([0, total - 1, page - 1, page, page + 1].filter((p) => p >= 0 && p < total))
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('gap')
    out.push(p)
  })
  return out
}

export function Pager({ page, totalPages, totalElements, size, onPage }: PagerProps) {
  if (totalElements === 0) return null
  const first = page * size + 1
  const last = Math.min(totalElements, first + size - 1)

  return (
    <nav className="pager" aria-label="Pagination">
      <span>
        {first}–{last} sur {totalElements}
      </span>
      {totalPages > 1 && (
        <div className="pager__pages">
          <button type="button" onClick={() => onPage(page - 1)} disabled={page === 0} aria-label="Page précédente">
            <Icon name="arrowLeft" />
          </button>
          {visiblePages(page, totalPages).map((p, i) =>
            p === 'gap' ? (
              <button key={`gap-${i}`} type="button" disabled aria-hidden="true">
                …
              </button>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPage(p)}
                aria-current={p === page ? 'page' : undefined}
                aria-label={`Page ${p + 1}`}
              >
                {p + 1}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={() => onPage(page + 1)}
            disabled={page >= totalPages - 1}
            aria-label="Page suivante"
          >
            <Icon name="arrowRight" />
          </button>
        </div>
      )}
    </nav>
  )
}
