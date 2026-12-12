import { api } from './api.ts'

export type ProductReview = {
  id: string
  text: string
  createdAt: string
}

function isReview(value: unknown): value is ProductReview {
  if (!value || typeof value !== 'object') {
    return false
  }

  const review = value as Record<string, unknown>
  return typeof review.id === 'string' && typeof review.text === 'string' && typeof review.createdAt === 'string'
}

export async function listReviews(productId: string): Promise<ProductReview[]> {
  const data = await api<unknown>(`/products/${encodeURIComponent(productId)}/reviews`)

  if (!data || typeof data !== 'object' || !('reviews' in data) || !Array.isArray(data.reviews)) {
    throw new Error('La respuesta de reseñas no es válida')
  }

  return data.reviews.filter(isReview)
}

export async function publishReview(productId: string, text: string): Promise<ProductReview> {
  const data = await api<unknown>(`/products/${encodeURIComponent(productId)}/reviews`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  })

  if (!data || typeof data !== 'object' || !('review' in data) || !isReview(data.review)) {
    throw new Error('La respuesta de reseñas no es válida')
  }

  return data.review
}
