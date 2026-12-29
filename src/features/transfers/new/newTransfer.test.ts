import { describe, expect, it } from 'vitest'
import { amountInRange, beneficiaryComplete, EMPTY_FORM, toRequest, withPrefix } from './newTransfer'

describe('nouveau transfert', () => {
  it("ajoute l'indicatif du pays d'arrivée", () => {
    expect(withPrefix('6 99 00 11 22', '+237')).toBe('+237699001122')
    expect(withPrefix('+23566001122', '+237')).toBe('+23566001122')
    expect(withPrefix('', '+237')).toBe('')
    expect(withPrefix('00237 699 00 11 22', '+237')).toBe('+237699001122')
    expect(withPrefix('237699001122', '+237')).toBe('+237699001122')
    expect(withPrefix('66 00 11 22', '+235')).toBe('+23566001122')
  })

  it('contrôle la plage de montant', () => {
    expect(amountInRange(0)).toBe(false)
    expect(amountInRange(1)).toBe(true)
    expect(amountInRange(50_000_000)).toBe(true)
    expect(amountInRange(50_000_001)).toBe(false)
  })

  it('exige les coordonnées du mode de réception', () => {
    const base = { ...EMPTY_FORM, fullName: 'Awa N.', phone: '699001122' }
    expect(beneficiaryComplete({ ...base, payoutMethod: 'MOBILE_MONEY', operator: 'MTN' })).toBe(false)
    expect(beneficiaryComplete({ ...base, payoutMethod: 'MOBILE_MONEY', operator: 'MTN', walletPhone: '699' })).toBe(true)
    expect(beneficiaryComplete({ ...base, payoutMethod: 'CASH_PICKUP', payoutPointId: 'p1' })).toBe(true)
  })

  it('envoie le motif seulement s’il est rempli', () => {
    expect(toRequest(EMPTY_FORM, 0, '+237').purpose).toBeUndefined()
    expect(toRequest({ ...EMPTY_FORM, purpose: ' Frais de scolarité ' }, 0, '+237').purpose).toBe('Frais de scolarité')
  })

  it('construit la requête attendue par l’API', () => {
    const req = toRequest(
      { ...EMPTY_FORM, amount: '100 000', fullName: ' Awa N. ', phone: '699001122', payoutMethod: 'BANK_TRANSFER', bankName: 'Banque', accountNumber: '123' },
      101_500,
      '+237',
    )
    expect(req).toEqual({
      originCountry: 'TD',
      destinationCountry: 'CM',
      amountXaf: 100000,
      expectedTotalXaf: 101500,
      beneficiary: {
        fullName: 'Awa N.',
        phone: '+237699001122',
        country: 'CM',
        payoutMethod: 'BANK_TRANSFER',
        payoutDetails: { bankName: 'Banque', accountNumber: '123' },
      },
    })
  })
})
