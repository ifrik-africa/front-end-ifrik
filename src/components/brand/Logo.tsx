// Logo IFRIK : logotype et symbole (Afrique en facettes)
import './Logo.css'

export function LogoWordmark({ className }: { className?: string }) {
  return (
    <span data-logo="" className={className}>
      <svg viewBox="14 12 325 131" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ifrik" focusable="false">
        <g fill="currentColor">
          <path d="M14.6 12.2H42.8V142.85H14.6Z" />
          <path d="M87.1 13L96 12.2H118.7V33.6H100L95 34.6L93 35.6L90.8 38L89.5 41L89.3 44V50.9H116.1V73.5H89.3V142.85H62.1L62.2 47L62.7 36L64.9 29L67.9 24L71 20.5L78 15.9Z" />
          <path d="M160.1 49.9L178 49.6H181.5V72.7H167L163 73.6L160.1 75L158 77L155.6 81L154.7 87V142.85H127.6V84L128.5 76L129.8 71L132.8 65L136 60.9L141 56.5L146 53.7L151 51.8Z" />
          <path d="M202.8 13L208 12.6L213 13.6L217 15.6L221.2 20L222.6 24L222.2 30L220 34.3L218 36.4L215 38.3L212 39.4L208 40L201 39.3L196 36.6L194 34.9L192.1 32L190.8 26L191.9 21L193.8 18L196 16L200 13.8Z" />
          <path d="M193.3 49.6H220.4V142.85H193.3Z" />
          <path d="M239.8 12.2H267.1V91.3L305 49.6H336.5L296.4 95.4L338.1 142.85H305.4L267.1 100.6V142.85H239.8Z" />
        </g>
      </svg>
    </span>
  )
}

export function LogoSymbol({ className }: { className?: string }) {
  return (
    <span data-logo="" className={className} aria-hidden="true">
      <svg viewBox="21 22 558 615" xmlns="http://www.w3.org/2000/svg" focusable="false">
        <g fill="currentColor">
          <path d="M143 22.8H287L330.6 67L97 290.9L21.4 177Z" />
          <path d="M345.2 106.6H482L503.5 185.5H361L214 322.9L176.6 265Z" />
          <path d="M378 217H577.2L452 358.6L377.2 407L377 551L340 636.1L238.5 476L238.4 348Z" />
          <path d="M408 421L436.3 407.2V475L408 530.5Z" />
          <path d="M472 469L503.7 453.6L503.6 487L472 515.4Z" />
        </g>
      </svg>
    </span>
  )
}
