import { describe, expect, it } from 'vitest'
import type { KycFile } from '../../../api/types'
import { acceptedKeys, filledCount, fromFile, toDraft } from './kycForm'

const file = {
  lastName: 'Djimet',
  firstNames: null,
  phone: null,
  email: null,
  consents: [{ code: 'DATA_PROCESSING', textVersion: '1', acceptedAt: '2026-12-01T10:00:00Z' }],
  requiredConsents: [
    { code: 'DATA_PROCESSING', textVersion: '1' },
    { code: 'TERMS_OF_SERVICE', textVersion: '1' },
  ],
} as unknown as KycFile

describe('formulaire KYC', () => {
  it('reprend le dossier et complète avec le compte', () => {
    const form = fromFile(file, { phone: '+23566000000', email: 'a@b.td' })
    expect(form.lastName).toBe('Djimet')
    expect(form.firstNames).toBe('')
    expect(form.phone).toBe('+23566000000')
    expect(filledCount(form)).toBe(3)
  })

  it('repère les consentements déjà acceptés', () => {
    expect([...acceptedKeys(file)]).toEqual(['DATA_PROCESSING@1'])
  })

  it('envoie des champs vides comme absents', () => {
    const draft = toDraft(fromFile(file), [], 3)
    expect(draft.lastName).toBe('Djimet')
    expect(draft.firstNames).toBeUndefined()
    expect(draft.idType).toBe('CNI')
    expect(draft.version).toBe(3)
  })
})
