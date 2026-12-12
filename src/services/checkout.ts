import { ApiError, api } from './api.ts'

const POLL_NOTE = 'La respuesta del pago no es válida'

export const ORDER_STATUSES = ['PENDING_PAYMENT', 'PAID', 'CANCELLED'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type CheckoutOrder = {
  id: string
  status: OrderStatus
  totalCents: number
  paymentUrl: string | null
}

export function startCheckout() {
  return api<unknown>('/checkout', {
    method: 'POST',
    body: JSON.stringify({}),
  }).then(readCheckoutOrder)
}

export function getOrder(orderId: string) {
  return api<unknown>(`/orders/${encodeURIComponent(orderId)}`).then(readCheckoutOrder)
}

export function isSafePaymentUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function readCheckoutOrder(data: unknown): CheckoutOrder {
  if (!isRecord(data)) {
    throw new ApiError(0, POLL_NOTE)
  }

  const { id, status, totalCents, paymentUrl } = data

  if (typeof id !== 'string' || id.length === 0 || id.length > 100) {
    throw new ApiError(0, POLL_NOTE)
  }

  if (!isOrderStatus(status)) {
    throw new ApiError(0, POLL_NOTE)
  }

  if (typeof totalCents !== 'number' || !Number.isInteger(totalCents) || totalCents < 0) {
    throw new ApiError(0, POLL_NOTE)
  }

  if (paymentUrl !== null && typeof paymentUrl !== 'string') {
    throw new ApiError(0, POLL_NOTE)
  }

  return {
    id,
    status,
    totalCents,
    paymentUrl,
  }
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.some((status) => status === value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
