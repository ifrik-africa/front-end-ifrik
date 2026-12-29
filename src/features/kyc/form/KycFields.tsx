// Champs d'identité, de coordonnées et de pièce du dossier KYC
import type { Country } from '../../../api/types'
import { Field } from '../../../components/forms/Field'
import { Select } from '../../../components/forms/inputs'
import { FormSection } from '../../../components/forms/FormSection'
import { todayIso } from '../../../utils/format'
import { DESK_REQUIRED, type KycForm } from './kycForm'

interface KycFieldsProps {
  form: KycForm
  set: (key: keyof KycForm, value: string) => void
  countries: Country[]
  errors: Record<string, string>
  /** guichet : l'agent saisit pour le client, sans remplissage automatique */
  desk?: boolean
  /** fiche déjà créée : le téléphone identifie le client et ne change plus */
  phoneLocked?: boolean
}

export function KycFields({ form, set, countries, errors, desk, phoneLocked }: KycFieldsProps) {
  const today = todayIso()
  const phoneHelp = phoneLocked
    ? 'Le numéro identifie le client : il ne change pas.'
    : desk
      ? "Avec ou sans l'indicatif du pays."
      : 'Format international, ex. +23566000000.'
  const text = (key: keyof KycForm, label: string, props: { type?: string; autoComplete?: string; help?: string; optional?: boolean; max?: string } = {}) => (
    <Field
      label={label}
      help={props.help}
      optional={props.optional || (desk && !DESK_REQUIRED.includes(key))}
      error={errors[key]}
    >
      {(c) => (
        <input
          {...c}
          type={props.type ?? 'text'}
          autoComplete={desk ? 'off' : props.autoComplete}
          readOnly={key === 'phone' && phoneLocked}
          max={props.max}
          value={form[key]}
          onChange={(e) => set(key, e.target.value)}
        />
      )}
    </Field>
  )
  const country = (key: 'nationality' | 'residenceCountry', label: string) => (
    <Field label={label} error={errors[key]}>
      {(c) => (
        <Select {...c} value={form[key]} onChange={(e) => set(key, e.target.value)}>
          <option value="">Choisir</option>
          {countries.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name}
            </option>
          ))}
        </Select>
      )}
    </Field>
  )

  return (
    <>
      <FormSection n={1} title="Identité">
        <div className="row2">
          {text('lastName', 'Nom', { autoComplete: 'family-name' })}
          {text('firstNames', 'Prénom(s)', { autoComplete: 'given-name' })}
        </div>
        <div className="row2">
          {text('birthDate', 'Date de naissance', { type: 'date', autoComplete: 'bday', max: today, help: '18 ans révolus.' })}
          {country('nationality', 'Nationalité')}
        </div>
      </FormSection>

      <FormSection n={2} title="Coordonnées">
        <div className="row2">
          {text('phone', 'Téléphone', { type: 'tel', autoComplete: 'tel', help: phoneHelp })}
          {text('email', 'E-mail', { type: 'email', autoComplete: 'email' })}
        </div>
        <div className="row2">
          {country('residenceCountry', 'Pays de résidence')}
          {text('city', 'Ville', { autoComplete: 'address-level2' })}
        </div>
        {text('addressLine', 'Adresse', { autoComplete: 'street-address' })}
      </FormSection>

      <FormSection n={3} title="Carte nationale d'identité" last={desk}>
        {text('idNumber', 'Numéro de la carte')}
        <div className="row2">
          {text('idIssueDate', 'Délivrée le', { type: 'date', max: today, optional: true })}
          {text('idExpiryDate', "Valable jusqu'au", { type: 'date' })}
        </div>
      </FormSection>
    </>
  )
}
