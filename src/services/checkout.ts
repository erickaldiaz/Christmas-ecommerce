import { api } from './api.ts'
import { readOrder } from './orders.ts'

export const ORDER_STATUSES = ['PENDING_PAYMENT', 'PAID', 'CANCELLED'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type CheckoutOrder = {
  id: string
  status: OrderStatus
  totalCents: number
  paymentUrl: string | null
}

export function startCheckout() {
  return api<unknown>('/orders', {
    method: 'POST',
    body: JSON.stringify({}),
  }).then(readOrder)
}

export function getOrder(orderId: string) {
  return api<unknown>(`/orders/${encodeURIComponent(orderId)}`).then(readOrder)
}

export function isSafePaymentUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}
