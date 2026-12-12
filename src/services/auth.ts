import { api } from './api.ts'

export type UserRole = 'CUSTOMER' | 'ADMIN'

export type User = {
  id: string
  email: string
  role: UserRole
}

type UserResponse = {
  user: User
}

export function register(email: string, password: string) {
  return api<UserResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }).then((data) => data.user)
}

export function login(email: string, password: string) {
  return api<UserResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }).then((data) => data.user)
}

export function logout() {
  return api('/auth/logout', { method: 'POST' })
}

export function me() {
  return api<UserResponse>('/auth/me').then((data) => data.user)
}
