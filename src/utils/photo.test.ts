import { describe, expect, it } from 'vitest'
import { fitWithin, jpegName, lightenPhoto } from './photo'

describe('photos envoyées', () => {
  it('réduit le plus grand côté sans déformer', () => {
    expect(fitWithin(4000, 3000, 2000)).toEqual({ width: 2000, height: 1500 })
    expect(fitWithin(3000, 4000, 2000)).toEqual({ width: 1500, height: 2000 })
  })

  it('n’agrandit jamais une petite photo', () => {
    expect(fitWithin(800, 600, 2000)).toEqual({ width: 800, height: 600 })
  })

  it('renomme la photo convertie en JPEG', () => {
    expect(jpegName('IMG_0042.png')).toBe('IMG_0042.jpg')
    expect(jpegName('photo')).toBe('photo.jpg')
  })

  it('laisse passer un PDF et une photo légère', async () => {
    const pdf = new File([new Uint8Array(2 * 1024 * 1024)], 'cni.pdf', { type: 'application/pdf' })
    const small = new File(['x'], 'cni.jpg', { type: 'image/jpeg' })
    expect(await lightenPhoto(pdf)).toBe(pdf)
    expect(await lightenPhoto(small)).toBe(small)
  })
})
