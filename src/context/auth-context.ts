import { createContext } from 'react'
import type { User } from '../services/auth.ts'

export type AuthContextValue = {
  user: User | null
  ready: boolean
  bootError: string
  register: (email: string, password: string) => Promise<User>
  login: (email: string, password: string) => Promise<User>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
