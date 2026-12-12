import type { Product } from '../types/product.ts'
import { api } from './api.ts'

export type CartItem = {
  id: string
  quantity: number
  lineTotalCents: number
  product: Product
}

export type CartCoupon = {
  code: string
}

export type Cart = {
  items: CartItem[]
  subtotalCents: number
  discountCents: number
  totalCents: number
  coupon: CartCoupon | null
}

export function getCart() {
  return api<Cart>('/cart')
}

export function addCartItem(productId: string, quantity: number) {
  return api<Cart>('/cart/items', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  })
}

export function updateCartItem(itemId: string, quantity: number) {
  return api<Cart>(`/cart/items/${encodeURIComponent(itemId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  })
}

export function removeCartItem(itemId: string) {
  return api<Cart>(`/cart/items/${encodeURIComponent(itemId)}`, {
    method: 'DELETE',
  })
}

export function applyCoupon(code: string) {
  return api<Cart>('/cart/coupon', {
    method: 'POST',
    body: JSON.stringify({ code }),
  })
}
