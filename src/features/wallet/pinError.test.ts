import { describe, expect, it } from 'vitest'
import { ApiError } from '../../api/errors'
import { pinErrorMessage } from './pinError'

describe('erreurs du code PIN', () => {
  it('indique les essais restants', () => {
    expect(pinErrorMessage(new ApiError({ status: 422, code: 'INVALID_PIN', attemptsLeft: 2 }))).toBe(
      'Code PIN incorrect. Il vous reste 2 essais.',
    )
    expect(pinErrorMessage(new ApiError({ status: 422, code: 'INVALID_PIN', attemptsLeft: 1 }))).toBe(
      'Code PIN incorrect. Il vous reste 1 essai.',
    )
  })

  it('signale le blocage', () => {
    expect(pinErrorMessage(new ApiError({ status: 423, code: 'PIN_BLOCKED' }))).toMatch(/bloqué/)
  })

  it("reprend le message de l'API pour les autres erreurs", () => {
    expect(pinErrorMessage(new ApiError({ status: 422, detail: 'Solde insuffisant.' }))).toBe('Solde insuffisant.')
    expect(pinErrorMessage(null)).toBeNull()
  })
})
