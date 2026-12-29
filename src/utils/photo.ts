// Photos prises au téléphone : allégées avant l'envoi pour rester sous la limite de l'API

/** taille maximale acceptée par l'API */
export const MAX_FILE_BYTES = 5 * 1024 * 1024

/** au-delà, la photo est réduite (une connexion mobile lente l'envoie aussi plus vite) */
const HEAVY_BYTES = 1.5 * 1024 * 1024
/** côté le plus long : une carte d'identité reste lisible */
const MAX_SIDE = 2000
const QUALITY = 0.85

/** dimensions réduites, proportions gardées */
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  const ratio = Math.min(1, max / Math.max(width, height))
  return { width: Math.round(width * ratio), height: Math.round(height * ratio) }
}

/** « IMG_0042.png » → « IMG_0042.jpg » */
export function jpegName(name: string): string {
  return `${name.replace(/\.[^.]+$/, '')}.jpg`
}

export async function lightenPhoto(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size <= HEAVY_BYTES) return file
  try {
    const image = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const size = fitWithin(image.width, image.height, MAX_SIDE)
    const canvas = document.createElement('canvas')
    canvas.width = size.width
    canvas.height = size.height
    canvas.getContext('2d')?.drawImage(image, 0, 0, size.width, size.height)
    image.close()
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', QUALITY))
    return blob && blob.size < file.size ? new File([blob], jpegName(file.name), { type: 'image/jpeg' }) : file
  } catch {
    // image illisible par le navigateur : l'API donnera son avis sur l'original
    return file
  }
}
