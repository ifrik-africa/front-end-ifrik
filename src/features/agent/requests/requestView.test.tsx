import { describe, expect, it } from 'vitest'
import type { CounterRequest } from '../../../api/types'
import { canCollect, countGap, requestSteps, VIEW_STATUS } from './requestView'

const request = {
  status: 'PENDING_DEPOSIT',
  statusReason: null,
  amountXaf: 100_000,
  receivedXaf: null,
  printCount: 0,
  beneficiary: { fullName: 'Paul Essomba' },
  createdAt: '2026-12-29T10:00:00Z',
  paidAt: null,
} as CounterRequest

const states = (r: CounterRequest) => requestSteps(r).map((s) => s.state)

describe('demande de transfert au guichet', () => {
  it('avance étape par étape', () => {
    expect(states(request)).toEqual(['done', 'current', 'todo', 'todo', 'todo'])
    expect(states({ ...request, printCount: 1 })).toEqual(['done', 'done', 'current', 'todo', 'todo'])
    expect(states({ ...request, printCount: 1, status: 'DEPOSIT_CONFIRMED', receivedXaf: 101_500 })).toEqual([
      'done',
      'done',
      'done',
      'current',
      'todo',
    ])
    expect(states({ ...request, printCount: 2, status: 'PAID' })).toEqual(['done', 'done', 'done', 'done', 'done'])
  })

  it('montre où une demande s’est arrêtée, avec le motif', () => {
    const steps = requestSteps({ ...request, printCount: 1, status: 'CANCELLED', statusReason: 'Client absent' })
    expect(steps[2]).toMatchObject({ state: 'failed', reason: 'Client absent' })
  })

  it('n’encaisse que ce qui est dû, et une seule fois', () => {
    expect(canCollect('PENDING_DEPOSIT')).toBe(true)
    expect(canCollect('DEPOSIT_CONFIRMED')).toBe(false)
    expect(canCollect('PROOF_SUBMITTED')).toBe(false)
  })

  it('signale l’écart entre les espèces comptées et le total', () => {
    expect(countGap(101_500, 101_500)).toBeUndefined()
    expect(countGap(null, 101_500)).toContain('Saisissez')
    expect(countGap(101_000, 101_500)).toContain('Il manque 500 FCFA')
    expect(countGap(102_000, 101_500)).toContain('500 FCFA en trop')
  })

  it('range chaque statut dans une seule file', () => {
    const all = Object.values(VIEW_STATUS).flat()
    expect(new Set(all).size).toBe(all.length)
    expect(all).toHaveLength(8)
  })
})
