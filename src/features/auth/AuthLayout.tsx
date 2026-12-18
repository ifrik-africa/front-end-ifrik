// Mise en page des écrans de connexion et d'inscription
import { Outlet } from 'react-router'
import { LogoSymbol, LogoWordmark } from '../../components/brand/Logo'
import './AuthLayout.css'

export function AuthLayout() {
  return (
    <div className="auth">
      <aside className="auth__brand">
        <LogoWordmark className="auth__logo" />
        <div>
          <p className="auth__tagline">Envoyez de l'argent entre le Tchad et le Cameroun.</p>
          <p>Chaque transfert est suivi étape par étape, du dépôt jusqu'au paiement du bénéficiaire.</p>
        </div>
        <LogoSymbol className="auth__symbol" />
      </aside>
      <main className="auth__panel">
        <Outlet />
      </main>
    </div>
  )
}
