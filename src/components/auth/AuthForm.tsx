import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '../../hooks/useAuth.ts'

type AuthFormProps = {
  mode: 'login' | 'register'
}

export function AuthForm({ mode }: AuthFormProps) {
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const isRegister = mode === 'register'

  if (user) {
    return <Navigate to="/" replace />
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
      const result = isRegister ? await register(email, password) : await login(email, password)

      if (!result.ok) {
        setError(result.message)
        return
      }

      navigate('/')
    } finally {
      setPending(false)
    }
  }

  return (
    <Card>
      <Title>{isRegister ? 'Creá tu cuenta' : 'Ingresá'}</Title>
      <Subtitle>
        {isRegister
          ? 'Usá tu email y una contraseña para comprar en la tienda.'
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
            onChange={(event) => setEmail(event.target.value)}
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
            onChange={(event) => setPassword(event.target.value)}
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
              onChange={(event) => setConfirmation(event.target.value)}
              required
            />
          </Field>
        ) : null}
        {error ? <ErrorMessage role="alert">{error}</ErrorMessage> : null}
        <SubmitButton type="submit" disabled={pending}>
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
            ¿Ya tenés cuenta? <SwitchLink to="/ingresar">Ingresar</SwitchLink>
          </>
        ) : (
          <>
            ¿No tenés cuenta? <SwitchLink to="/registro">Crear cuenta</SwitchLink>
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
