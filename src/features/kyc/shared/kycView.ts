// Données d'identité affichées (lecture seule) et journal d'un dossier KYC
import type { KycFile } from '../../../api/types'
import type { JournalEntry } from '../../../components/status/Journal'
import type { KeyValue } from '../../../components/data/KeyValues'
import { formatLocalDate } from '../../../utils/format'
import { actorLabel, countryLabel, KYC_STATUS } from '../../../utils/labels'

const ID_TYPE: Record<string, string> = { CNI: "Carte nationale d'identité" }

export function identityItems(f: KycFile): KeyValue[] {
  const v = (value: string | null, format?: (s: string) => string): KeyValue['value'] =>
    value ? (format ? format(value) : value) : '—'
  return [
    { label: 'Nom', value: v(f.lastName), missing: !f.lastName },
    { label: 'Prénom(s)', value: v(f.firstNames), missing: !f.firstNames },
    { label: 'Date de naissance', value: v(f.birthDate, formatLocalDate), missing: !f.birthDate },
    { label: 'Nationalité', value: v(f.nationality, countryLabel), missing: !f.nationality },
    { label: 'Pays de résidence', value: v(f.residenceCountry, countryLabel), missing: !f.residenceCountry },
    { label: 'Ville', value: v(f.city), missing: !f.city },
    { label: 'Adresse', value: v(f.addressLine), missing: !f.addressLine },
    { label: 'Téléphone', value: v(f.phone), missing: !f.phone },
    { label: 'E-mail', value: v(f.email) },
    { label: 'Pièce', value: f.idType ? (ID_TYPE[f.idType] ?? f.idType) : '—', missing: !f.idType },
    { label: 'N° de pièce', value: v(f.idNumber), missing: !f.idNumber },
    { label: 'Délivrée le', value: v(f.idIssueDate, formatLocalDate), missing: !f.idIssueDate },
    { label: "Valable jusqu'au", value: v(f.idExpiryDate, formatLocalDate), missing: !f.idExpiryDate },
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
