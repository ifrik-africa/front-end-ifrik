// Formulaire KYC : valeurs saisies ↔ dossier de l'API
import type { ConsentAcceptance, KycDraftRequest, KycFile } from '../../../api/types'

export interface KycForm {
  lastName: string
  firstNames: string
  birthDate: string
  nationality: string
  residenceCountry: string
  phone: string
  email: string
  addressLine: string
  city: string
  idNumber: string
  idIssueDate: string
  idExpiryDate: string
}

export const KYC_FIELDS: (keyof KycForm)[] = [
  'lastName',
  'firstNames',
  'birthDate',
  'nationality',
  'residenceCountry',
  'phone',
  'email',
  'addressLine',
  'city',
  'idNumber',
  'idIssueDate',
  'idExpiryDate',
]

/** champs exigés à la soumission (idIssueDate reste facultative) */
export const REQUIRED_FIELDS: (keyof KycForm)[] = KYC_FIELDS.filter((f) => f !== 'idIssueDate')

/** au guichet, l'agent voit le client : e-mail, ville et adresse ne sont pas exigés */
export const DESK_REQUIRED = REQUIRED_FIELDS.filter((f) => !['email', 'addressLine', 'city'].includes(f))

export const EMPTY_KYC = Object.fromEntries(KYC_FIELDS.map((f) => [f, ''])) as unknown as KycForm

/** dossier du client, ou fiche lue au guichet */
export function fromFile(f: Pick<KycFile, keyof KycForm>, fallback: { phone?: string; email?: string } = {}): KycForm {
  return {
    lastName: f.lastName ?? '',
    firstNames: f.firstNames ?? '',
    birthDate: f.birthDate ?? '',
    nationality: f.nationality ?? '',
    residenceCountry: f.residenceCountry ?? '',
    phone: f.phone ?? fallback.phone ?? '',
    email: f.email ?? fallback.email ?? '',
    addressLine: f.addressLine ?? '',
    city: f.city ?? '',
    idNumber: f.idNumber ?? '',
    idIssueDate: f.idIssueDate ?? '',
    idExpiryDate: f.idExpiryDate ?? '',
  }
}

export function consentKey(c: ConsentAcceptance): string {
  return `${c.code}@${c.textVersion}`
}

/** consentements requis déjà acceptés dans le dossier */
export function acceptedKeys(f: Pick<KycFile, 'consents' | 'requiredConsents'>): Set<string> {
  const given = new Set(f.consents.map(consentKey))
  return new Set(f.requiredConsents.map(consentKey).filter((k) => given.has(k)))
}

export function toDraft(form: KycForm, consents: ConsentAcceptance[], version: number | null): KycDraftRequest {
  const value = (s: string) => s.trim() || undefined
  return {
    profileType: 'INDIVIDUAL',
    idType: 'CNI',
    lastName: value(form.lastName),
    firstNames: value(form.firstNames),
    birthDate: value(form.birthDate),
    nationality: value(form.nationality),
    residenceCountry: value(form.residenceCountry),
    phone: value(form.phone.replace(/[\s.-]/g, '')),
    email: value(form.email),
    addressLine: value(form.addressLine),
    city: value(form.city),
    idNumber: value(form.idNumber),
    idIssueDate: value(form.idIssueDate),
    idExpiryDate: value(form.idExpiryDate),
    acceptedConsents: consents,
    version: version ?? undefined,
  }
}

export function filledCount(form: KycForm): number {
  return REQUIRED_FIELDS.filter((k) => form[k].trim()).length
}
