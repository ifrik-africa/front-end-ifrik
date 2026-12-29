import { describe, expect, it } from 'vitest'
import { ApiError } from '../../../api/errors'
import { EMPTY_KYC } from '../../kyc/form/kycForm'
import { cardErrors, clearanceOf, looksLikePhone, missingFields, toIdentity } from './deskClient'

const complete = {
  ...EMPTY_KYC,
  lastName: ' Mahamat ',
  firstNames: 'Awa',
  birthDate: '1990-04-12',
  nationality: 'TD',
  residenceCountry: 'TD',
  phone: '66001122',
  idNumber: ' 0012345 ',
  idExpiryDate: '2030-01-01',
}

describe('fiche client au guichet', () => {
  it('n’exige ni e-mail, ni ville, ni adresse', () => {
    expect(missingFields(complete)).toEqual({})
    expect(Object.keys(missingFields(EMPTY_KYC))).toEqual([
      'lastName',
      'firstNames',
      'birthDate',
      'nationality',
      'residenceCountry',
      'phone',
      'idNumber',
      'idExpiryDate',
    ])
  })

  it('envoie les champs vides comme absents et la version de la fiche lue', () => {
    const body = toIdentity(complete, 4)
    expect(body.lastName).toBe('Mahamat')
    expect(body.idNumber).toBe('0012345')
    expect(body.email).toBeUndefined()
    expect(body.version).toBe(4)
    expect(toIdentity(complete).version).toBeUndefined()
  })

  it('range les erreurs par champ et les adresse à l’agent', () => {
    const err = new ApiError({
      status: 422,
      code: 'KYC_INCOMPLETE',
      errors: [
        { field: 'identity.lastName', code: 'REQUIRED', message: 'Ce champ est obligatoire.' },
        { field: 'documents.BACK', code: 'REQUIRED', message: 'Ajoutez le verso de votre CNI.' },
        { field: 'birthDate', code: 'UNDERAGE', message: 'Vous devez avoir 18 ans révolus.' },
      ],
    })
    expect(cardErrors(err)).toEqual({
      lastName: 'Ce champ est obligatoire.',
      'documents.BACK': 'Joignez le verso de la carte.',
      birthDate: 'Le client doit avoir 18 ans révolus.',
    })
    expect(cardErrors(new TypeError('réseau'))).toEqual({})
  })

  it('dit où en est l’identité du client', () => {
    const kyc = { status: 'VALIDATED', expired: false, canSendTransfer: true } as const
    expect(clearanceOf(kyc)).toBe('cleared')
    expect(clearanceOf({ ...kyc, expired: true, canSendTransfer: false })).toBe('expired')
    expect(clearanceOf({ ...kyc, status: 'SUBMITTED', canSendTransfer: false })).toBe('waiting')
    expect(clearanceOf({ ...kyc, status: 'NOT_SUBMITTED', canSendTransfer: false })).toBe('to_check')
  })

  it('reconnaît un numéro de téléphone', () => {
    expect(looksLikePhone('+235 66 00 11 22')).toBe(true)
    expect(looksLikePhone('66001122')).toBe(true)
    expect(looksLikePhone('Mahamat')).toBe(false)
  })
})
