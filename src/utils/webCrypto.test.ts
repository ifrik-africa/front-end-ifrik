import { webcrypto } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { installWebCryptoFallback, sha256, uuidV4, type CryptoTarget } from './webCrypto'

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
const text = (value: string) => new TextEncoder().encode(value)
const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

describe('sha256', () => {
  it('donne les empreintes de référence', () => {
    expect(hex(sha256(text('')))).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
    expect(hex(sha256(text('abc')))).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
    expect(hex(sha256(text('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')))).toBe(
      '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1',
    )
  })

  it('donne le même résultat que le navigateur, quelle que soit la longueur', async () => {
    for (let length = 0; length <= 200; length++) {
      const data = webcrypto.getRandomValues(new Uint8Array(length))
      const expected = new Uint8Array(await webcrypto.subtle.digest('SHA-256', data))
      expect(hex(sha256(data))).toBe(hex(expected))
    }
  })

  it('calcule l’empreinte PKCE de l’exemple de la RFC 7636', () => {
    expect(base64url(sha256(text('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')))).toBe(
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    )
  })
})

describe('uuidV4', () => {
  it('respecte le format UUID v4', () => {
    const ids = new Set(Array.from({ length: 50 }, () => uuidV4(crypto)))
    expect(ids.size).toBe(50)
    for (const id of ids) expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })
})

describe('installWebCryptoFallback', () => {
  it('complète un navigateur sans HTTPS', async () => {
    const target: CryptoTarget = { getRandomValues: crypto.getRandomValues.bind(crypto) }
    installWebCryptoFallback(target)
    const data = text('code PKCE')
    const digest = new Uint8Array(await target.subtle!.digest('SHA-256', data))
    expect(hex(digest)).toBe(hex(new Uint8Array(await webcrypto.subtle.digest('SHA-256', data))))
    await expect(target.subtle!.digest('SHA-1', data)).rejects.toThrow()
    expect(target.randomUUID!()).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('ne touche pas à un navigateur en HTTPS', () => {
    const subtle = { digest: () => Promise.resolve(new ArrayBuffer(32)) }
    const randomUUID = () => 'déjà-là'
    const target: CryptoTarget = { getRandomValues: crypto.getRandomValues.bind(crypto), subtle, randomUUID }
    installWebCryptoFallback(target)
    expect(target.subtle).toBe(subtle)
    expect(target.randomUUID).toBe(randomUUID)
  })
})
