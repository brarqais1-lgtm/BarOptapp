import { v4 as uuidv4 } from 'uuid'
import type { BarOptDB } from '../../database/db'
import type { ExaminationImage } from '../../database/schema'

export async function addExamImage(
  examinationId: string,
  blob: Blob,
  db: BarOptDB,
): Promise<ExaminationImage> {
  const now = new Date().toISOString()
  const image: ExaminationImage = {
    id: uuidv4(),
    examinationId,
    data: blob,
    mimeType: blob.type || 'image/jpeg',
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
