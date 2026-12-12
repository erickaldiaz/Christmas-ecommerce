import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ApiError } from '../services/api.ts'
import { login as loginRequest, logout as logoutRequest, me, register as registerRequest } from '../services/auth.ts'
import type { User } from '../services/auth.ts'
import { AuthContext } from './auth-context.ts'
import type { AuthContextValue } from './auth-context.ts'

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [bootError, setBootError] = useState('')

  useEffect(() => {
    let active = true

    me()
      .then((currentUser) => {
        if (!active) {
          return
        }

        setUser(currentUser)
        setBootError('')
      })
      .catch((error: unknown) => {
        if (!active) {
          return
        }

        setUser(null)

        if (error instanceof ApiError && error.status === 401) {
          setBootError('')
          return
        }

        setBootError(
          error instanceof ApiError
            ? error.message
            : 'No pudimos confirmar la sesión.',
        )
      })
      .finally(() => {
        if (active) {
          setReady(true)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    const nextUser = await registerRequest(email, password)
    setUser(nextUser)
    setBootError('')
    return nextUser
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const nextUser = await loginRequest(email, password)
    setUser(nextUser)
    setBootError('')
    return nextUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
      setUser(null)
    } catch (error) {
      setBootError(
        error instanceof ApiError ? error.message : 'No pudimos cerrar la sesión.',
      )
      throw error
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      bootError,
      register,
      login,
      logout,
    }),
    [user, ready, bootError, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
