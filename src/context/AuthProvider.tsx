import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './auth-context.ts'
import type { AuthContextValue } from './auth-context.ts'
import { createAccount, readValidSession, signIn, signOut } from '../services/authStorage.ts'

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState(readValidSession)

  const register = useCallback(async (email: string, password: string) => {
    const result = await createAccount(email, password)

    if (result.ok) {
      setUser(result.session)
    }

    return result
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const result = await signIn(email, password)

    if (result.ok) {
      setUser(result.session)
    }

    return result
  }, [])

  const logout = useCallback(() => {
    signOut()
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      register,
      login,
      logout,
    }),
    [user, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
