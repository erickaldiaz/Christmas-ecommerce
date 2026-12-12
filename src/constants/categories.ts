export const CHRISTMAS_CATEGORIES = [
  { name: 'Árboles', slug: 'TREES' },
  { name: 'Adornos', slug: 'ORNAMENTS' },
  { name: 'Luces', slug: 'LIGHTS' },
  { name: 'Decoración', slug: 'DECORATIONS' },
  { name: 'Regalos', slug: 'GIFTS' },
  { name: 'Indumentaria', slug: 'APPAREL' },
] as const

export type CategorySlug = (typeof CHRISTMAS_CATEGORIES)[number]['slug']

export function findCategory(slug: string | null) {
  if (!slug) {
    return null
  }

  return CHRISTMAS_CATEGORIES.find((category) => category.slug === slug) ?? null
}
