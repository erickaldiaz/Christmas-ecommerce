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
  name: string
  category: CategorySlug
  price: number
  stock: number
  summary: string
  motif: ProductMotif
}
