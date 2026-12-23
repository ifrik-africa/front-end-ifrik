// Connexion : la saisie de l'identifiant et du mot de passe se fait sur la page sécurisée Keycloak
import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { signIn } from '../../api/auth'
import { OIDC_AUTHORITY } from '../../auth/oidc'
import { sessionStore } from '../../auth/session'
import { Button } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { DEMO_MODE } from '../../layout/Topbar'
import { DemoAccounts } from './DemoAccounts'

/** machine de Keycloak, rappelée quand elle ne répond pas (réglage à vérifier) */
function keycloakHost(): string {
  try {
    return new URL(OIDC_AUTHORITY).host
  } catch {
    return OIDC_AUTHORITY
  }
}

export function LoginPage() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const [endReason] = useState(() => sessionStore.takeEndReason())
  /** identifiant proposé à Keycloak ('' : bouton principal) */
  const [pending, setPending] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  async function go(loginHint?: string) {
    setPending(loginHint ?? '')
    setFailed(false)
    try {
      await signIn({ from, loginHint })
    } catch {
      setPending(null)
      setFailed(true)
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    void go()
  }

  return (
    <form className="auth__card" onSubmit={submit} noValidate>
      <h1>Connexion</h1>
      <p>Vous êtes redirigé vers la page sécurisée IFRIK. Connectez-vous avec votre e-mail ou votre numéro de téléphone.</p>

      {endReason === 'expired' && !failed && (
        <Notice tone="amber" title="Session expirée">
          Reconnectez-vous pour continuer.
        </Notice>
      )}
      {failed && (
        <Notice tone="red" live title="Connexion impossible">
          Le service de connexion ({keycloakHost()}) ne répond pas. Réessayez dans un instant.
        </Notice>
      )}

      <Button type="submit" size="block" variant="primary" icon="lock" busy={pending === ''} disabled={pending !== null}>
        Se connecter
      </Button>

      {DEMO_MODE && <DemoAccounts pending={pending} onPick={(login) => void go(login)} />}

      <p className="auth__switch">
        Pas encore de compte ? <Link to="/inscription">Créer un compte</Link>
      </p>
    </form>
  )
}
