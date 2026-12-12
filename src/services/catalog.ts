import type { CategorySlug } from '../constants/categories.ts'
import { PRODUCTS } from '../data/products.ts'

type CatalogQuery = {
  query: string
  categorySlug: CategorySlug | null
}

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function filterProducts({ query, categorySlug }: CatalogQuery) {
  const term = normalizeText(query.trim())

  return PRODUCTS.filter((product) => {
    const matchesCategory = !categorySlug || product.category === categorySlug
    const haystack = normalizeText(`${product.name} ${product.summary}`)
    const matchesQuery = term.length === 0 || haystack.includes(term)

    return matchesCategory && matchesQuery
  })
}

export function findProduct(productId: string) {
  return PRODUCTS.find((product) => product.id === productId) ?? null
}

export function productCountLabel(count: number) {
  return count === 1 ? '1 producto' : `${count} productos`
}
