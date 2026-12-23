// Création d'un compte client, puis connexion sur la page Keycloak avec l'e-mail choisi
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { signIn, useRegister } from '../../api/auth'
import { errorCode, errorMessage, fieldErrors } from '../../api/errors'
import type { RegisterRequest } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { Field } from '../../components/forms/Field'
import { Notice } from '../../components/feedback/Notice'

const EMPTY: RegisterRequest = { firstNames: '', lastName: '', phone: '', email: '', password: '' }
const FIELDS = Object.keys(EMPTY)

export function RegisterPage() {
  const [form, setForm] = useState<RegisterRequest>(EMPTY)
  /** compte créé : 'redirect' pendant l'ouverture de Keycloak, 'manual' s'il ne répond pas */
  const [created, setCreated] = useState<'redirect' | 'manual' | null>(null)
  const mutation = useRegister()

  const errors = fieldErrors(mutation.error)
  const code = errorCode(mutation.error)
  if (code === 'EMAIL_ALREADY_USED') errors.email ??= 'Cet e-mail est déjà utilisé.'
  if (code === 'PHONE_ALREADY_USED') errors.phone ??= 'Ce numéro est déjà utilisé.'
  const hasFieldError = Object.keys(errors).some((f) => FIELDS.includes(f))

  const set = (key: keyof RegisterRequest) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  function submit(e: FormEvent) {
    e.preventDefault()
    const email = form.email.trim()
    mutation.mutate(
      {
        firstNames: form.firstNames.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.replace(/\s/g, ''),
        email,
        password: form.password,
      },
      {
        onSuccess: () => {
          setCreated('redirect')
          signIn({ loginHint: email }).catch(() => setCreated('manual'))
        },
      },
    )
  }

  if (created) {
    return (
      <div className="auth__card">
        <h1>Compte créé</h1>
        <Notice tone="green" live title="Bienvenue chez IFRIK">
          {created === 'redirect'
            ? 'Ouverture de la page de connexion…'
            : 'Connectez-vous avec votre e-mail et le mot de passe choisi.'}
        </Notice>
        {created === 'manual' && (
          <p className="auth__switch">
            <Link to="/connexion">Se connecter</Link>
          </p>
        )}
      </div>
    )
  }

  return (
    <form className="auth__card" onSubmit={submit} noValidate>
      <h1>Créer un compte</h1>
      <p>Vous vérifierez votre identité ensuite pour pouvoir envoyer de l'argent.</p>

      {mutation.error && !hasFieldError && (
        <Notice tone="red" live title="Inscription impossible">
          {errorMessage(mutation.error)}
        </Notice>
      )}

      <div className="row2">
        <Field label="Prénom(s)" error={errors.firstNames}>
          {(c) => <input {...c} autoComplete="given-name" value={form.firstNames} onChange={set('firstNames')} />}
        </Field>
        <Field label="Nom" error={errors.lastName}>
          {(c) => <input {...c} autoComplete="family-name" value={form.lastName} onChange={set('lastName')} />}
        </Field>
      </div>
      <Field label="Téléphone" help="Avec l'indicatif, ex. +235 66 00 00 00" error={errors.phone}>
        {(c) => <input {...c} type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} />}
      </Field>
      <Field label="E-mail" error={errors.email}>
        {(c) => <input {...c} type="email" autoComplete="email" value={form.email} onChange={set('email')} />}
      </Field>
      <Field label="Mot de passe" help="Entre 8 et 72 caractères." error={errors.password}>
        {(c) => (
          <input
            {...c}
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            value={form.password}
            onChange={set('password')}
          />
        )}
      </Field>

      <Button type="submit" size="block" variant="primary" busy={mutation.isPending}>
        Créer mon compte
      </Button>

      <p className="auth__switch">
        Déjà inscrit ? <Link to="/connexion">Se connecter</Link>
      </p>
    </form>
  )
}
