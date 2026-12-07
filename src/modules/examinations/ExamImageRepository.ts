import { v4 as uuidv4 } from 'uuid'
import type { BarOptDB } from '../../database/db'
import type { ExaminationImage } from '../../database/schema'

const MAX_DIMENSION = 1280
const JPEG_QUALITY = 0.75

export async function compressImage(blob: Blob): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      let { width, height } = img
      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        if (width >= height) {
          height = Math.round((height * MAX_DIMENSION) / width)
          width = MAX_DIMENSION
        } else {
          width = Math.round((width * MAX_DIMENSION) / height)
          height = MAX_DIMENSION
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        out => out ? resolve(out) : reject(new Error('toBlob failed')),
        'image/jpeg',
        JPEG_QUALITY,
      )
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image load failed')) }
    img.src = url
  })
}

export async function addExamImage(
  examinationId: string,
  blob: Blob,
  db: BarOptDB,
): Promise<ExaminationImage> {
  const compressed = await compressImage(blob)
  return saveExamImageBlob(examinationId, compressed, db)
}

export async function saveExamImageBlob(
  examinationId: string,
  blob: Blob,
  db: BarOptDB,
): Promise<ExaminationImage> {
  const now = new Date().toISOString()
  const image: ExaminationImage = {
    id: uuidv4(),
    examinationId,
    data: blob,
    mimeType: 'image/jpeg',
    capturedAt: now,
    createdAt: now,
    updatedAt: now,
  }
  await db.examinationImages.add(image)
  return image
}

export async function getExamImages(
  examinationId: string,
  db: BarOptDB,
): Promise<ExaminationImage[]> {
  return db.examinationImages
    .where('examinationId')
    .equals(examinationId)
    .sortBy('capturedAt')
}

export async function deleteExamImage(id: string, db: BarOptDB): Promise<void> {
  await db.examinationImages.delete(id)
}
