import type { CategorySlug } from '../constants/categories.ts'

export type ProductMotif =
  | 'tree'
  | 'slim-tree'
  | 'warm-lights'
  | 'cool-lights'
  | 'berry-wreath'
  | 'bow-wreath'
  | 'baubles'
  | 'star'
  | 'runner'
  | 'napkins'
  | 'nativity'
  | 'figures'

export type Product = {
  id: string
  slug: string
  name: string
  description: string
  priceCents: number
  stock: number
  imageUrl: string
  category: CategorySlug
  categoryLabel: string
}
