import { describe, expect, it } from 'vitest'
import type { TimelineEntry } from '../api/types'
import { actorLabel, countryLabel, REQUEST_STATUS, timelineLabel, TRANSFER_STATUS } from './labels'

const entry = (over: Partial<TimelineEntry>): TimelineEntry => ({
  id: 1,
  type: 'CREATED',
  fromStatus: null,
  toStatus: null,
  message: null,
  actor: 'YOU',
  actorUserId: null,
  actorName: null,
  visibility: null,
  createdAt: '2026-12-18T10:00:00Z',
  ...over,
})

describe('labels', () => {
  it('nomme les pays du corridor', () => {
    expect(countryLabel('TD')).toBe('Tchad')
    expect(countryLabel('GA')).toBe('GA')
  })

  it('a un libellé pour chaque statut de transfert', () => {
    expect(Object.keys(TRANSFER_STATUS)).toHaveLength(8)
    expect(Object.keys(REQUEST_STATUS)).toEqual(Object.keys(TRANSFER_STATUS))
  })

  it('décrit la chronologie', () => {
    expect(timelineLabel(entry({ type: 'STATUS_CHANGED', toStatus: 'PAID' }))).toBe('Payé')
    expect(timelineLabel(entry({ type: 'PROOF_REFUSED' }))).toBe('Justificatif refusé')
    expect(timelineLabel(entry({ type: 'FORM_PRINTED' }))).toBe('Demande imprimée')
  })

  it("préfère le nom réel de l'auteur", () => {
    expect(actorLabel('STAFF', 'Opérateur démo')).toBe('Opérateur démo')
    expect(actorLabel('YOU')).toBe('Vous')
  })
})
