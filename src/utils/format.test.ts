import { describe, expect, it } from 'vitest'
import {
  formatAge,
  formatAmount,
  formatLocalDate,
  formatRate,
  formatSize,
  initials,
  parseAmount,
  searchText,
  signedAmount,
  todayIso,
  typedAmount,
} from './format'

const nbsp = (s: string) => s.replace(/[\u202f\u00a0]/g, ' ')

describe('format', () => {
  it('sépare les milliers des montants FCFA', () => {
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

  it('cherche un téléphone quelle que soit la façon de le taper', () => {
    expect(searchText('66 00 11 22')).toBe('66001122')
    expect(searchText('+235 66.00.11.22')).toBe('+23566001122')
    expect(searchText('00235 66 00 11 22 ')).toBe('+23566001122')
    expect(searchText(' IFK-DEMO-0003 ')).toBe('IFK-DEMO-0003')
    expect(searchText('Mahamat Saleh')).toBe('Mahamat Saleh')
  })

  it('signe les mouvements du relevé', () => {
    expect(nbsp(signedAmount(-5000))).toBe('− 5 000')
    expect(nbsp(signedAmount(100000))).toBe('+ 100 000')
  })

  it('regroupe un montant pendant la saisie', () => {
    expect(nbsp(typedAmount('15000'))).toBe('15 000')
    expect(nbsp(typedAmount('1a2 5'))).toBe('125')
    expect(typedAmount('abc')).toBe('')
    expect(typedAmount('123456789012').replace(/\D/g, '')).toHaveLength(10)
  })

  it('formate les tailles et les initiales', () => {
    expect(formatSize(412 * 1024)).toBe('412 Ko')
    expect(initials('Jean M.')).toBe('JM')
  })
})
