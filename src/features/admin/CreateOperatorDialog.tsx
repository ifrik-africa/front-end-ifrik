// Création d'un compte opérateur
import { useState } from 'react'
import { useCreateOperator } from '../../api/admin'
import { errorCode, errorMessage, fieldErrors } from '../../api/errors'
import type { CreateOperatorRequest } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { Dialog } from '../../components/overlays/Dialog'
import { Field } from '../../components/forms/Field'
import { Notice } from '../../components/feedback/Notice'
import { useToast } from '../../components/feedback/useToast'

const EMPTY: CreateOperatorRequest = { displayName: '', email: '', phone: '', password: '' }

export function CreateOperatorDialog({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState(EMPTY)
  const mutation = useCreateOperator()
  const toast = useToast()

  const errors = fieldErrors(mutation.error)
  const code = errorCode(mutation.error)
  if (code === 'EMAIL_ALREADY_USED') errors.email ??= 'Cet e-mail est déjà utilisé.'
  if (code === 'PHONE_ALREADY_USED') errors.phone ??= 'Ce numéro est déjà utilisé.'
  const global = mutation.error && Object.keys(errors).length === 0

  const set = (key: keyof CreateOperatorRequest) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  function submit() {
    mutation.mutate(
      { ...form, displayName: form.displayName.trim(), email: form.email.trim(), phone: form.phone.replace(/\s/g, '') },
      {
        onSuccess: (u) => {
          toast.show(`Compte de ${u.displayName} créé.`, 'ok')
          onClose()
        },
      },
    )
  }

  return (
    <Dialog
      title="Nouvel opérateur"
      description="Communiquez le mot de passe à l'opérateur par un canal sûr."
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" busy={mutation.isPending}>
            Créer le compte
          </Button>
        </>
      }
    >
      {global && (
        <Notice tone="red" live title="Création impossible">
          {errorMessage(mutation.error)}
        </Notice>
      )}
      <Field label="Nom affiché" error={errors.displayName}>
        {(c) => <input {...c} value={form.displayName} onChange={set('displayName')} />}
      </Field>
      <Field label="E-mail" error={errors.email}>
        {(c) => <input {...c} type="email" autoComplete="off" value={form.email} onChange={set('email')} />}
      </Field>
      <Field label="Téléphone" error={errors.phone}>
        {(c) => <input {...c} type="tel" value={form.phone} onChange={set('phone')} />}
      </Field>
      <Field label="Mot de passe provisoire" help="Entre 8 et 72 caractères." error={errors.password}>
        {(c) => <input {...c} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />}
      </Field>
    </Dialog>
  )
}
