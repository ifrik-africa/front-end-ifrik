// Formatage des montants (FCFA), taux, dates et tailles de fichier

const TZ = 'Africa/Douala'
const number = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const dateFmt = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' })
const longDateFmt = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })
const dayMonthFmt = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, day: '2-digit', month: '2-digit' })
const isoDayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })

/** 1015000 → « 1 015 000 » */
export function formatAmount(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return number.format(value)
}

/** relevé : 5000 → « + 5 000 », -5000 → « − 5 000 » */
export function signedAmount(value: number): string {
  return `${value < 0 ? '−' : '+'} ${formatAmount(Math.abs(value))}`
}

/** 1015000 → « 1 015 000 FCFA » */
export function formatXaf(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : `${formatAmount(value)} FCFA`
}

/** points de base : 150 → « 1,5 % » */
export function formatRate(bp: number): string {
  return `${(bp / 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %`
}

/** date seule de l'API (AAAA-MM-JJ) → « 18/12/2026 » */
export function formatLocalDate(value: string | null | undefined): string {
  if (!value) return '—'
  const [y, m, d] = value.split('-')
  return `${d}/${m}/${y}`
}

export function formatDate(iso: string | null | undefined): string {
  return iso ? dateFmt.format(new Date(iso)) : '—'
}

export function formatLongDate(date: Date): string {
  const s = longDateFmt.format(date)
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function formatTime(iso: string | null | undefined): string {
  return iso ? timeFmt.format(new Date(iso)) : '—'
}

/** « 18/12/2026 à 11:20 » */
export function formatDateTime(iso: string | null | undefined): string {
  return iso ? `${formatDate(iso)} à ${formatTime(iso)}` : '—'
}

/** style cachet : « 18.12 · 11:20 » */
export function formatStamp(iso: string | null | undefined): string {
  if (!iso) return '—'
  return `${dayMonthFmt.format(new Date(iso)).replace('/', '.')} · ${formatTime(iso)}`
}

/** ancienneté : « il y a 2 h 14 » */
export function formatAge(iso: string | null | undefined, now: number = Date.now()): string {
  if (!iso) return '—'
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000))
  if (minutes < 1) return "à l'instant"
  if (minutes < 60) return `il y a ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `il y a ${hours} h ${String(minutes % 60).padStart(2, '0')}`
  return `il y a ${Math.floor(hours / 24)} j`
}

export function ageInHours(iso: string | null | undefined, now: number = Date.now()): number {
  return iso ? (now - new Date(iso).getTime()) / 3_600_000 : 0
}

/** date du jour à Douala, au format de l'API */
export function todayIso(now: Date = new Date()): string {
  return isoDayFmt.format(now)
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`
  return `${(bytes / (1024 * 1024)).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`
}

/** « Jean M. » → « JM » */
export function initials(name: string | null | undefined): string {
  if (!name) return '·'
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('')
}

/** saisie libre « 1 000 000 » → 1000000 ; null si vide */
export function parseAmount(raw: string): number | null {
  const digits = raw.replace(/\D/g, '')
  return digits ? Number(digits) : null
}

/** recherche : un téléphone tapé avec des espaces est ramené à sa forme enregistrée (« 66 00 11 22 » → « 66001122 ») */
export function searchText(raw: string): string {
  const text = raw.trim()
  return /^\+?[\d\s.]{8,20}$/.test(text) ? text.replace(/[\s.]/g, '').replace(/^00/, '+') : text
}

/** montant en cours de saisie : chiffres seulement, groupés par milliers (« 1500000 » → « 1 500 000 ») */
export function typedAmount(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10)
  return digits ? formatAmount(Number(digits)) : ''
}

/** numéro court d'une opération sans référence, repris à l'identique sur chaque ligne qu'elle a produite */
export function operationNumber(operationId: string): string {
  return `Op. ${operationId.slice(0, 8).toUpperCase()}`
}

/** numéro court d'une référence (IFK-2612-0457 → 0457) */
export function shortRef(reference: string): string {
  return reference.split('-').at(-1) ?? reference
}
