// Lignes lisibles des coordonnées de réception (payoutDetails normalisés par l'API)
import type { Beneficiary } from '../../../api/types'
import { DETAIL_FIELD, PAYOUT_METHOD } from '../../../utils/labels'

/** identifiants techniques masqués quand un libellé existe */
const HIDDEN = ['payoutPointId', 'operator']

export function payoutLines(b: Beneficiary): string[] {
  const d = b.payoutDetails
  const lines = [PAYOUT_METHOD[b.payoutMethod]]
  for (const [key, value] of Object.entries(d)) {
    if (value === null || value === undefined || value === '') continue
    if (HIDDEN.includes(key) && (d.payoutPointName || d.operatorLabel)) continue
    if (key === 'payoutPointCity') continue
    const text = key === 'payoutPointName' && d.payoutPointCity ? `${String(value)} (${String(d.payoutPointCity)})` : String(value)
    lines.push(`${DETAIL_FIELD[key] ?? key} : ${text}`)
  }
  return lines
}
