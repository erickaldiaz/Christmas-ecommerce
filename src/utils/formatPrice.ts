const PESO_FORMAT = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})

export function formatPrice(amount: number) {
  return PESO_FORMAT.format(amount)
}
