// Alerte de solde bas d'une agence
import type { Agency } from '../../api/types'

/** solde UV passé sous le seuil d'alerte (0 = pas d'alerte) */
export function isLow(a: Agency): boolean {
  return a.lowBalanceThresholdXaf > 0 && a.uvBalanceXaf < a.lowBalanceThresholdXaf
}
