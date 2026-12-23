// Retour de la page Keycloak : jetons enregistrés, profil chargé, ouverture de l'espace du compte
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { completeSignIn, logout } from '../../api/auth'
import { errorCode } from '../../api/errors'
import { ButtonLink, Button } from '../../components/actions/Button'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Notice } from '../../components/feedback/Notice'
import { homeFor } from '../../app/homeFor'

// le code de retour ne sert qu'une fois (double montage en développement)
let running: ReturnType<typeof completeSignIn> | null = null

function finish() {
  running ??= completeSignIn().finally(() => {
    setTimeout(() => {
      running = null
    }, 0)
  })
  return running
}

export function LoginCallbackPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    let active = true
    finish().then(
      ({ user, from }) => {
        if (active) navigate(from ?? homeFor(user.role), { replace: true })
      },
      (err: unknown) => {
        if (active) setError(err)
      },
    )
    return () => {
      active = false
    }
  }, [navigate])

  if (!error) {
    return (
      <div className="auth__card">
        <h1>Connexion</h1>
        <p>Ouverture de votre espace…</p>
        <SkeletonBlock lines={3} />
      </div>
    )
  }

  const refused = errorCode(error) === 'UNAUTHENTICATED' || errorCode(error) === 'ACCESS_DENIED'
  return (
    <div className="auth__card">
      <h1>Connexion</h1>
      {refused ? (
        <Notice tone="red" live title="Accès refusé">
          Ce compte est désactivé ou inconnu d'IFRIK. Contactez IFRIK, ou connectez-vous avec un autre compte.
        </Notice>
      ) : (
        <Notice tone="red" live title="Connexion interrompue">
          La connexion n'a pas abouti. Recommencez depuis la page de connexion.
        </Notice>
      )}
      {refused ? (
        <Button size="block" variant="primary" icon="logout" onClick={() => void logout()}>
          Changer de compte
        </Button>
      ) : (
        <ButtonLink to="/connexion" replace size="block" variant="primary">
          Revenir à la connexion
        </ButtonLink>
      )}
    </div>
  )
}
