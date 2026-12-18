// Barre du haut : menu (mobile), logo, recherche, zone de droite
import type { ReactNode } from 'react'
import { Icon } from '../components/brand/Icon'
import { LogoWordmark } from '../components/brand/Logo'
import './Topbar.css'

interface TopbarProps {
  onMenu?: () => void
  menuOpen?: boolean
  /** recherche, navigation client… */
  children?: ReactNode
  right: ReactNode
}

export function Topbar({ onMenu, menuOpen, children, right }: TopbarProps) {
  return (
    <header className="topbar">
      {onMenu && (
        <button
          type="button"
          className="topbar__menu"
          onClick={onMenu}
          aria-label="Ouvrir le menu"
          aria-expanded={menuOpen}
          aria-controls="rail"
        >
          <Icon name="menu" />
        </button>
      )}
      <LogoWordmark className="topbar__mobile-logo" />
      {children}
      <div className="topbar__right">{right}</div>
    </header>
  )
}

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true'

export function DemoBadge() {
  return DEMO_MODE ? <span className="demo-badge">Démonstration</span> : null
}
