import { createContext } from 'react'
import type { AuthResult, Session } from '../types/auth.ts'

export type AuthContextValue = {
  user: Session | null
  register: (email: string, password: string) => Promise<AuthResult>
  login: (email: string, password: string) => Promise<AuthResult>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
