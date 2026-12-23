import { describe, expect, it } from 'vitest'
import type { Agency } from '../../api/types'
import { isLow } from './lowBalance'

const agency = (uvBalanceXaf: number, lowBalanceThresholdXaf: number) =>
  ({ uvBalanceXaf, lowBalanceThresholdXaf }) as Agency

describe("solde bas d'une agence", () => {
  it('alerte sous le seuil', () => {
    expect(isLow(agency(40000, 50000))).toBe(true)
    expect(isLow(agency(50000, 50000))).toBe(false)
  })

  it("n'alerte pas sans seuil", () => {
    expect(isLow(agency(0, 0))).toBe(false)
  })
})
