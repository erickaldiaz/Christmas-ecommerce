import type { CategorySlug } from '../constants/categories.ts'
import type { Product } from '../types/product.ts'
import { api } from './api.ts'

const CATALOG_PAGE_LIMIT = 50

type CatalogQuery = {
  query: string
  categorySlug: CategorySlug | null
}

type ProductListResponse = {
  items: Product[]
  page: number
  limit: number
  total: number
  totalPages: number
}

type ProductDetailResponse = {
  product: Product
}

export function listProducts({ query, categorySlug }: CatalogQuery) {
  const params = new URLSearchParams()
  const term = query.trim()

  if (term) {
    params.set('q', term)
  }

  if (categorySlug) {
    params.set('category', categorySlug)
  }

  params.set('limit', String(CATALOG_PAGE_LIMIT))

  return api<ProductListResponse>(`/products?${params.toString()}`)
}

export function getProduct(idOrSlug: string) {
  return api<ProductDetailResponse>(`/products/${encodeURIComponent(idOrSlug)}`).then(
    (data) => data.product,
  )
}

export function productCountLabel(count: number) {
  return count === 1 ? '1 producto' : `${count} productos`
}
