import { ApiError, api } from './api.ts'

export const ORDER_STATUSES = ['PENDING_PAYMENT', 'PAID', 'CANCELLED'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type OrderLine = {
  id: string
  productId: string
  productName: string
  quantity: number
  unitPriceCents: number
  lineTotalCents: number
}

export type ShippingAddress = {
  street: string
  city: string
  province: string
  postalCode: string
}

export type CustomerOrder = {
  id: string
  status: OrderStatus
  subtotalCents: number
  discountCents: number
  totalCents: number
  coupon: { code: string } | null
  shippingAddress: ShippingAddress
  paymentUrl: string | null
  createdAt: string
  items: OrderLine[]
}

const INVALID_ORDER = 'La respuesta del pedido no es válida'

export function listOrders() {
  return api<unknown>('/orders').then(readOrderList)
}

export function getOrder(orderId: string) {
  return api<unknown>(`/orders/${encodeURIComponent(orderId)}`).then(readOrder)
}

export function placeOrder() {
  return api<unknown>('/orders', {
    method: 'POST',
    body: JSON.stringify({}),
  }).then(readOrder)
}

function readOrderList(data: unknown) {
  if (!isRecord(data) || !Array.isArray(data.orders)) {
    throw new ApiError(0, INVALID_ORDER)
  }

  return { orders: data.orders.map(readOrder) }
}

export function readOrder(data: unknown): CustomerOrder {
  if (!isRecord(data)) {
    throw new ApiError(0, INVALID_ORDER)
  }

  const {
    id,
    status,
    subtotalCents,
    discountCents,
    totalCents,
    coupon,
    shippingAddress,
    paymentUrl,
    createdAt,
    items,
  } = data

  if (typeof id !== 'string' || id.length === 0 || id.length > 100) {
    throw new ApiError(0, INVALID_ORDER)
  }

  if (!isOrderStatus(status)) {
    throw new ApiError(0, INVALID_ORDER)
  }

  if (!isCents(subtotalCents) || !isCents(discountCents) || !isCents(totalCents)) {
    throw new ApiError(0, INVALID_ORDER)
  }

  if (coupon !== null && (!isRecord(coupon) || typeof coupon.code !== 'string')) {
    throw new ApiError(0, INVALID_ORDER)
  }

  if (!isAddress(shippingAddress)) {
    throw new ApiError(0, INVALID_ORDER)
  }

  if (paymentUrl !== null && typeof paymentUrl !== 'string') {
    throw new ApiError(0, INVALID_ORDER)
  }

  if (typeof createdAt !== 'string') {
    throw new ApiError(0, INVALID_ORDER)
  }

  if (!Array.isArray(items)) {
    throw new ApiError(0, INVALID_ORDER)
  }

  return {
    id,
    status,
    subtotalCents,
    discountCents,
    totalCents,
    coupon: coupon ? { code: coupon.code } : null,
    shippingAddress,
    paymentUrl,
    createdAt,
    items: items.map(readLine),
  }
}

function readLine(data: unknown): OrderLine {
  if (!isRecord(data)) {
    throw new ApiError(0, INVALID_ORDER)
  }

  const { id, productId, productName, quantity, unitPriceCents, lineTotalCents } = data

  if (
    typeof id !== 'string' ||
    typeof productId !== 'string' ||
    typeof productName !== 'string' ||
    !isCents(quantity) ||
    quantity < 1 ||
    !isCents(unitPriceCents) ||
    !isCents(lineTotalCents)
  ) {
    throw new ApiError(0, INVALID_ORDER)
  }

  return { id, productId, productName, quantity, unitPriceCents, lineTotalCents }
}

function isAddress(value: unknown): value is ShippingAddress {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.street === 'string' &&
    typeof value.city === 'string' &&
    typeof value.province === 'string' &&
    typeof value.postalCode === 'string'
  )
}

function isCents(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.some((status) => status === value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
