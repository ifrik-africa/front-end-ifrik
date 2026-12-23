// Création d'une agence et du compte de son responsable : agent (par son super partenaire) ou super partenaire (par IFRIK)
import { useState } from 'react'
import { errorCode, errorMessage, fieldErrors } from '../../api/errors'
import { useCreateSuperPartner } from '../../api/network'
import { useCreateAgent } from '../../api/partner'
import type { Agency, NewAgency } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { useToast } from '../../components/feedback/useToast'
import { Field } from '../../components/forms/Field'
import { Select } from '../../components/forms/inputs'
import { Dialog } from '../../components/overlays/Dialog'

const EMPTY = { name: '', city: '', address: '', displayName: '', email: '', phone: '', password: '' }
type Form = typeof EMPTY

export function CreateAgencyDialog({ kind, onClose }: { kind: 'agent' | 'superPartner'; onClose: () => void }) {
  const [form, setForm] = useState<Form>(EMPTY)
  const [country, setCountry] = useState('TD')
  const createAgent = useCreateAgent()
  const createSuperPartner = useCreateSuperPartner()
  const mutation = kind === 'agent' ? createAgent : createSuperPartner
  const toast = useToast()

  const raw = fieldErrors(mutation.error)
  // champs imbriqués : « manager.email » pour un agent, « agency.manager.email » pour un super partenaire
  const err = (k: string) => raw[k] ?? raw[`agency.${k}`]
  const code = errorCode(mutation.error)
  const errors = {
    name: err('name'),
    city: err('city'),
    address: err('address'),
    displayName: err('manager.displayName'),
    email: err('manager.email') ?? (code === 'EMAIL_ALREADY_USED' ? 'Cet e-mail est déjà utilisé.' : undefined),
    phone: err('manager.phone') ?? (code === 'PHONE_ALREADY_USED' ? 'Ce numéro est déjà utilisé.' : undefined),
    password: err('manager.password'),
    country: raw.country,
  }
  const global = Boolean(mutation.error) && Object.values(errors).every((e) => !e)

  const set = (key: keyof Form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }))

  function submit() {
    const agency: NewAgency = {
      name: form.name.trim(),
      city: form.city.trim(),
      address: form.address.trim() || undefined,
      manager: {
        displayName: form.displayName.trim(),
        email: form.email.trim(),
        phone: form.phone.replace(/\s/g, ''),
        password: form.password,
      },
    }
    const onSuccess = (a: Agency) => {
      toast.show(`${a.name} créée (code ${a.code}).`, 'ok')
      onClose()
    }
    if (kind === 'agent') createAgent.mutate(agency, { onSuccess })
    else createSuperPartner.mutate({ country, agency }, { onSuccess })
  }

  return (
    <Dialog
      title={kind === 'agent' ? 'Nouvel agent' : 'Nouveau super partenaire'}
      description="Le compte du responsable est créé avec ce mot de passe provisoire : communiquez-le par un canal sûr."
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" busy={mutation.isPending}>
            Créer l'agence
          </Button>
        </>
      }
    >
      {global && (
        <Notice tone="red" live title="Création impossible">
          {errorMessage(mutation.error)}
        </Notice>
      )}
      <div className="row2">
        <Field label="Nom de l'agence" error={errors.name}>
          {(c) => <input {...c} maxLength={120} value={form.name} onChange={set('name')} />}
        </Field>
        {kind === 'superPartner' ? (
          <Field label="Pays" error={errors.country}>
            {(c) => (
              <Select {...c} value={country} onChange={(e) => setCountry(e.target.value)}>
                <option value="TD">Tchad</option>
                <option value="CM">Cameroun</option>
              </Select>
            )}
          </Field>
        ) : (
          <Field label="Ville" error={errors.city}>
            {(c) => <input {...c} maxLength={80} value={form.city} onChange={set('city')} />}
          </Field>
        )}
      </div>
      {kind === 'superPartner' && (
        <Field label="Ville" error={errors.city}>
          {(c) => <input {...c} maxLength={80} value={form.city} onChange={set('city')} />}
        </Field>
      )}
      <Field label="Adresse" optional error={errors.address}>
        {(c) => <input {...c} maxLength={200} value={form.address} onChange={set('address')} />}
      </Field>
      <Field label="Responsable (nom affiché)" error={errors.displayName}>
        {(c) => <input {...c} maxLength={120} value={form.displayName} onChange={set('displayName')} />}
      </Field>
      <div className="row2">
        <Field label="E-mail" error={errors.email}>
          {(c) => <input {...c} type="email" autoComplete="off" value={form.email} onChange={set('email')} />}
        </Field>
        <Field label="Téléphone" error={errors.phone}>
          {(c) => <input {...c} type="tel" value={form.phone} onChange={set('phone')} />}
        </Field>
      </div>
      <Field label="Mot de passe provisoire" help="Entre 8 et 72 caractères." error={errors.password}>
        {(c) => <input {...c} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />}
      </Field>
    </Dialog>
  )
}
