// Données d'identité affichées (lecture seule) et journal d'un dossier KYC
import type { KycFile } from '../../../api/types'
import type { JournalEntry } from '../../../components/status/Journal'
import type { KeyValue } from '../../../components/data/KeyValues'
import { formatLocalDate } from '../../../utils/format'
import { actorLabel, countryLabel, KYC_STATUS } from '../../../utils/labels'
import { DESK_REQUIRED, REQUIRED_FIELDS, type KycForm } from '../form/kycForm'

const ID_TYPE: Record<string, string> = { CNI: "Carte nationale d'identité" }

/** desk : fiche remplie au guichet, où e-mail, ville et adresse ne sont pas exigés */
export function identityItems(f: Pick<KycFile, keyof KycForm | 'idType'>, desk = false): KeyValue[] {
  const required = desk ? DESK_REQUIRED : REQUIRED_FIELDS
  const item = (label: string, key: keyof KycForm, format: (s: string) => string = (s) => s): KeyValue => {
    const value = f[key]
    return { label, value: value ? format(value) : '—', missing: !value && required.includes(key) }
  }
  return [
    item('Nom', 'lastName'),
    item('Prénom(s)', 'firstNames'),
    item('Date de naissance', 'birthDate', formatLocalDate),
    item('Nationalité', 'nationality', countryLabel),
    item('Pays de résidence', 'residenceCountry', countryLabel),
    item('Ville', 'city'),
    item('Adresse', 'addressLine'),
    item('Téléphone', 'phone'),
    item('E-mail', 'email'),
    { label: 'Pièce', value: f.idType ? (ID_TYPE[f.idType] ?? f.idType) : '—', missing: !f.idType },
    item('N° de pièce', 'idNumber'),
    item('Délivrée le', 'idIssueDate', formatLocalDate),
    item("Valable jusqu'au", 'idExpiryDate', formatLocalDate),
  ]
}

export function historyEntries(f: KycFile): JournalEntry[] {
  return [...f.history].reverse().map((h) => ({
    key: h.id,
    at: h.createdAt,
    who: actorLabel(h.actor, h.actorName),
    text: `${KYC_STATUS[h.toStatus as keyof typeof KYC_STATUS] ?? h.toStatus}${h.reason ? ` · ${h.reason}` : ''}`,
  }))
}
