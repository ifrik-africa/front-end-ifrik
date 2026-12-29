import { describe, expect, it } from 'vitest'
import type { UvOperation } from '../../api/types'
import { commissionRule } from './commissionRule'

const line = (o: Partial<UvOperation>): UvOperation => ({
  id: 1,
  operationId: 'op1',
  type: 'COMMISSION',
  amountXaf: 300,
  balanceAfterXaf: 300,
  counterparty: null,
  reference: null,
  createdAt: '2026-12-29T09:00:00Z',
  ...o,
})

const plain = (text?: string) => text?.replace(/\s/g, ' ')

describe('commissionRule', () => {
  it("cite l'opération d'origine, son montant et le taux", () => {
    const deposit = line({ id: 2, type: 'DEPOSIT', amountXaf: -100_000 })
    expect(plain(commissionRule(line({}), [deposit]))).toBe("Dépôt d'espèces · 100 000 FCFA × 0,3 %")
  })

  it("retrouve le taux malgré l'arrondi au franc inférieur", () => {
    const cashIn = line({ id: 2, type: 'CASH_IN', amountXaf: -51_250 })
    expect(plain(commissionRule(line({ amountXaf: 153 }), [cashIn]))).toBe("Encaissement d'un transfert · 51 250 FCFA × 0,3 %")
  })

  it('ne donne pas de taux sur un petit montant', () => {
    const deposit = line({ id: 2, type: 'DEPOSIT', amountXaf: -500 })
    expect(plain(commissionRule(line({ amountXaf: 1 }), [deposit]))).toBe("Dépôt d'espèces · 500 FCFA")
  })

  it('reste muet pour une conversion ou une opération plus ancienne', () => {
    expect(commissionRule(line({ type: 'COMMISSION_PAYOUT' }), [])).toBeUndefined()
    expect(commissionRule(line({}), [])).toBeUndefined()
  })
})
