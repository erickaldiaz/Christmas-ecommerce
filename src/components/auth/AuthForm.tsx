import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '../../hooks/useAuth.ts'
import { ApiError } from '../../services/api.ts'

type AuthFormProps = {
  mode: 'login' | 'register'
}

export function AuthForm({ mode }: AuthFormProps) {
  const { user, ready, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const nextPath = safeReturnPath(location.state)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [rateLimited, setRateLimited] = useState(false)
  const isRegister = mode === 'register'

  if (!ready) {
    return null
  }

  if (user) {
    return <Navigate to={nextPath} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (isRegister && password !== confirmation) {
      setError('Las contraseñas no coinciden')
      return
    }

    setPending(true)

    try {
      if (isRegister) {
        await register(email, password)
      } else {
        await login(email, password)
      }

      navigate(nextPath)
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message)
        setRateLimited(caught.status === 429)
        return
      }

      throw caught
    } finally {
      setPending(false)
    }
  }

  function updateEmail(value: string) {
    setEmail(value)
    setRateLimited(false)
  }

  function updatePassword(value: string) {
    setPassword(value)
    setRateLimited(false)
  }

  return (
    <Card>
      <Title>{isRegister ? 'Creá tu cuenta' : 'Ingresá'}</Title>
      <Subtitle>
        {isRegister
          ? 'Usá tu email y una contraseña de al menos 8 caracteres.'
          : 'Volvé a entrar con el email y la contraseña de tu cuenta.'}
      </Subtitle>
      <Form onSubmit={handleSubmit}>
        <Field>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => updateEmail(event.target.value)}
            required
          />
        </Field>
        <Field>
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={password}
            onChange={(event) => updatePassword(event.target.value)}
            required
          />
        </Field>
        {isRegister ? (
          <Field>
            <Label htmlFor="confirmation">Repetir contraseña</Label>
            <Input
              id="confirmation"
              name="confirmation"
              type="password"
              autoComplete="new-password"
              value={confirmation}
              onChange={(event) => {
                setConfirmation(event.target.value)
                setRateLimited(false)
              }}
              required
            />
          </Field>
        ) : null}
        {error ? <ErrorMessage role="alert">{error}</ErrorMessage> : null}
        <SubmitButton type="submit" disabled={pending || rateLimited}>
          {pending
            ? isRegister
              ? 'Creando cuenta…'
              : 'Ingresando…'
            : isRegister
              ? 'Crear cuenta'
              : 'Ingresar'}
        </SubmitButton>
      </Form>
      <SwitchText>
        {isRegister ? (
          <>
            ¿Ya tenés cuenta? <SwitchLink to="/ingresar" state={location.state}>Ingresar</SwitchLink>
          </>
        ) : (
          <>
            ¿No tenés cuenta? <SwitchLink to="/registro" state={location.state}>Crear cuenta</SwitchLink>
          </>
        )}
      </SwitchText>
    </Card>
  )
}

const Card = styled.section`
  width: min(440px, 100%);
  margin: 12px auto;
  padding: 32px 28px;
  border: 1px solid ${({ theme }) => theme.color.line};
`

const Title = styled.h1`
  font-size: 28px;
  font-weight: 500;
`

const Subtitle = styled.p`
  margin-top: 8px;
  color: ${({ theme }) => theme.color.muted};
  font-size: 15px;
`

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 24px;
`

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

const Label = styled.label`
  font-size: 13px;
  font-weight: 600;
`

const Input = styled.input`
  padding: 12px 14px;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
  color: ${({ theme }) => theme.color.ink};

  &:focus {
    outline: 2px solid ${({ theme }) => theme.color.red};
    outline-offset: 1px;
  }
`

const ErrorMessage = styled.p`
  color: ${({ theme }) => theme.color.danger};
  font-size: 14px;
`

const SubmitButton = styled.button`
  padding: 13px 16px;
  border: 0;
  background: ${({ theme }) => theme.color.red};
  color: ${({ theme }) => theme.color.white};
  font-weight: 600;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.color.redDark};
  }

  &:disabled {
    cursor: wait;
    opacity: 0.7;
  }
`

const SwitchText = styled.p`
  margin-top: 18px;
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
`

const SwitchLink = styled(Link)`
  color: ${({ theme }) => theme.color.red};
  font-weight: 600;
`

function safeReturnPath(state: unknown) {
  if (!state || typeof state !== 'object' || !('from' in state)) {
    return '/'
  }

  const from = state.from
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//')) {
    return '/'
  }

  return from
}
