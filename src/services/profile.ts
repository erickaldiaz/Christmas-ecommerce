import { ApiError, api } from './api.ts'
import type { ShippingAddress } from './orders.ts'

export type Profile = {
  email: string
  address: ShippingAddress | null
}

const INVALID_PROFILE = 'La respuesta del perfil no es válida'

export function getProfile() {
  return api<unknown>('/profile').then(readProfile)
}

export function updateAddress(address: ShippingAddress) {
  return api<unknown>('/profile/address', {
    method: 'PUT',
    body: JSON.stringify(address),
  }).then(readProfile)
}

function readProfile(data: unknown): Profile {
  if (!isRecord(data) || typeof data.email !== 'string') {
    throw new ApiError(0, INVALID_PROFILE)
  }

  if (data.address === null) {
    return { email: data.email, address: null }
  }

  if (!isAddress(data.address)) {
    throw new ApiError(0, INVALID_PROFILE)
  }

  return { email: data.email, address: data.address }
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
