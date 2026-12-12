export const CHRISTMAS_CATEGORIES = [
  { name: 'Árboles', slug: 'arboles' },
  { name: 'Luces', slug: 'luces' },
  { name: 'Coronas', slug: 'coronas' },
  { name: 'Adornos', slug: 'adornos' },
  { name: 'Mesa', slug: 'mesa' },
  { name: 'Pesebres', slug: 'pesebres' },
] as const

export type CategorySlug = (typeof CHRISTMAS_CATEGORIES)[number]['slug']

export function findCategory(slug: string | null) {
  if (!slug) {
    return null
  }

  return CHRISTMAS_CATEGORIES.find((category) => category.slug === slug) ?? null
}
