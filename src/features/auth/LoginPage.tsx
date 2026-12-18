// Connexion par e-mail ou téléphone
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useLogin } from '../../api/auth'
import { errorCode, errorMessage, fieldErrors } from '../../api/errors'
import { sessionStore } from '../../auth/session'
import { Button } from '../../components/actions/Button'
import { Field } from '../../components/forms/Field'
import { Notice } from '../../components/feedback/Notice'
import { DEMO_MODE } from '../../layout/Topbar'
import { DemoAccounts } from './DemoAccounts'

export function LoginPage() {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [endReason] = useState(() => sessionStore.takeEndReason())
  const mutation = useLogin()
  const errors = fieldErrors(mutation.error)

  function submit(e: FormEvent) {
    e.preventDefault()
    mutation.mutate({ login: login.trim(), password })
  }

  const code = errorCode(mutation.error)
  const globalError =
    mutation.error && !errors.login && !errors.password
      ? code === 'INVALID_CREDENTIALS'
        ? 'Identifiant ou mot de passe incorrect.'
        : errorMessage(mutation.error)
      : null

  return (
    <form className="auth__card" onSubmit={submit} noValidate>
      <h1>Connexion</h1>
      <p>Accédez à votre espace avec votre e-mail ou votre numéro de téléphone.</p>

      {endReason === 'expired' && !mutation.error && (
        <Notice tone="amber" title="Session expirée">
          Reconnectez-vous pour continuer.
        </Notice>
      )}
      {globalError && (
        <Notice tone="red" live title="Connexion impossible">
          {globalError}
        </Notice>
      )}

      <Field label="E-mail ou téléphone" error={errors.login}>
        {(c) => (
          <input
            {...c}
            type="text"
            autoComplete="username"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            required
          />
        )}
      </Field>
      <Field label="Mot de passe" error={errors.password}>
        {(c) => (
          <input
            {...c}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        )}
      </Field>

      <Button type="submit" size="block" variant="primary" busy={mutation.isPending}>
        Se connecter
      </Button>

      {DEMO_MODE && <DemoAccounts onPick={setLogin} />}

      <p className="auth__switch">
        Pas encore de compte ? <Link to="/inscription">Créer un compte</Link>
      </p>
    </form>
  )
}
