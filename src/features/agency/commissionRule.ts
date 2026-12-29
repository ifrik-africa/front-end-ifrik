// Règle d'une ligne de commission : opération d'origine, montant et taux du barème
import type { UvOperation } from '../../api/types'
import { formatRate, formatXaf } from '../../utils/format'
import { UV_OPERATION } from '../../utils/labels'

/** en dessous, l'arrondi au franc ne permet plus de retrouver le taux */
const MIN_FOR_RATE = 10_000

export function commissionRule(commission: UvOperation, operations: UvOperation[]): string | undefined {
  if (commission.type !== 'COMMISSION') return undefined
  const origin = operations.find((o) => o.operationId === commission.operationId)
  if (!origin) return undefined
  const base = Math.abs(origin.amountXaf)
  const rate = base >= MIN_FOR_RATE ? ` × ${formatRate(Math.ceil((commission.amountXaf * 10_000) / base))}` : ''
  return `${UV_OPERATION[origin.type]} · ${formatXaf(base)}${rate}`
}
