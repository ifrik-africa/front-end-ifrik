// Saisie d'un nouveau transfert : état du formulaire, contrôles, requête envoyée à l'API
import type { NewTransfer, PayoutMethod } from '../../../api/types'

export const MIN_AMOUNT = 1
export const MAX_AMOUNT = 50_000_000
export const MIN_PURPOSE = 3
export const MAX_PURPOSE = 200

export interface TransferForm {
  originCountry: string
  destinationCountry: string
  amount: string
  fullName: string
  phone: string
  payoutMethod: PayoutMethod | null
  bankName: string
  accountNumber: string
  payoutPointId: string
  operator: string
  walletPhone: string
  purpose: string
}

export const EMPTY_FORM: TransferForm = {
  originCountry: 'TD',
  destinationCountry: 'CM',
  amount: '',
  fullName: '',
  phone: '',
  payoutMethod: null,
  bankName: '',
  accountNumber: '',
  payoutPointId: '',
  operator: '',
  walletPhone: '',
  purpose: '',
}

/** numéro saisi sans indicatif → numéro complet attendu par l'API */
export function withPrefix(raw: string, prefix: string): string {
  const compact = raw.replace(/[\s.-]/g, '')
  if (!compact || compact.startsWith('+')) return compact
  if (compact.startsWith('00')) return `+${compact.slice(2)}`
  // indicatif déjà saisi sans le « + » : un numéro local ne dépasse pas 9 chiffres
  if (compact.length > 9 && compact.startsWith(prefix.slice(1))) return `+${compact}`
  return `${prefix}${compact}`
}

export function amountOf(form: TransferForm): number | null {
  const digits = form.amount.replace(/\D/g, '')
  return digits ? Number(digits) : null
}

export function amountInRange(amount: number | null): boolean {
  return amount !== null && amount >= MIN_AMOUNT && amount <= MAX_AMOUNT
}

export function payoutComplete(form: TransferForm): boolean {
  switch (form.payoutMethod) {
    case 'BANK_TRANSFER':
      return Boolean(form.bankName.trim() && form.accountNumber.trim())
    case 'CASH_PICKUP':
      return Boolean(form.payoutPointId)
    case 'MOBILE_MONEY':
      return Boolean(form.operator && form.walletPhone.trim())
    default:
      return false
  }
}

export function beneficiaryComplete(form: TransferForm): boolean {
  return Boolean(form.fullName.trim() && form.phone.trim()) && payoutComplete(form)
}

function payoutDetails(form: TransferForm, prefix: string): Record<string, string> {
  switch (form.payoutMethod) {
    case 'BANK_TRANSFER':
      return { bankName: form.bankName.trim(), accountNumber: form.accountNumber.trim() }
    case 'CASH_PICKUP':
      return { payoutPointId: form.payoutPointId }
    case 'MOBILE_MONEY':
      return { operator: form.operator, walletPhone: withPrefix(form.walletPhone, prefix) }
    default:
      return {}
  }
}

export function toRequest(form: TransferForm, expectedTotalXaf: number, prefix: string): NewTransfer {
  return {
    originCountry: form.originCountry,
    destinationCountry: form.destinationCountry,
    amountXaf: amountOf(form) ?? 0,
    expectedTotalXaf,
    purpose: form.purpose.trim() || undefined,
    beneficiary: {
      fullName: form.fullName.trim(),
      phone: withPrefix(form.phone, prefix),
      country: form.destinationCountry,
      payoutMethod: form.payoutMethod as PayoutMethod,
      payoutDetails: payoutDetails(form, prefix),
    },
  }
}
