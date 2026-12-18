import { describe, expect, it } from 'vitest'
import { formatAge, formatAmount, formatLocalDate, formatRate, formatSize, initials, parseAmount, todayIso } from './format'

const nbsp = (s: string) => s.replace(/[\u202f\u00a0]/g, ' ')

describe('format', () => {
  it('sépare les milliers des montants XAF', () => {
    expect(nbsp(formatAmount(1015000))).toBe('1 015 000')
    expect(formatAmount(null)).toBe('—')
  })

  it('affiche le taux en pourcentage', () => {
    expect(nbsp(formatRate(150))).toBe('1,5 %')
    expect(nbsp(formatRate(200))).toBe('2 %')
  })

  it('lit une date seule sans décalage de fuseau', () => {
    expect(formatLocalDate('2026-12-18')).toBe('18/12/2026')
  })

  it("calcule l'ancienneté", () => {
    const now = Date.parse('2026-12-18T12:00:00Z')
    expect(formatAge('2026-12-18T11:48:00Z', now)).toBe('il y a 12 min')
    expect(formatAge('2026-12-18T09:46:00Z', now)).toBe('il y a 2 h 14')
    expect(formatAge('2026-12-15T12:00:00Z', now)).toBe('il y a 3 j')
  })

  it('donne la date du jour à Douala', () => {
    expect(todayIso(new Date('2026-12-18T23:30:00Z'))).toBe('2026-12-19')
  })

  it('lit un montant saisi avec des espaces', () => {
    expect(parseAmount('1 000 000')).toBe(1000000)
    expect(parseAmount('')).toBeNull()
  })

  it('formate les tailles et les initiales', () => {
    expect(formatSize(412 * 1024)).toBe('412 Ko')
    expect(initials('Jean M.')).toBe('JM')
  })
})
