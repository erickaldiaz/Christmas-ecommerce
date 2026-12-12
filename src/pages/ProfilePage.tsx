import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { AddressForm, AddressSummary } from '../components/profile/AddressForm.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { ApiError } from '../services/api.ts'
import { getProfile, updateAddress } from '../services/profile.ts'
import type { ShippingAddress } from '../services/orders.ts'

const EMPTY_ADDRESS: ShippingAddress = {
  street: '',
  city: '',
  province: '',
  postalCode: '',
}

export function ProfilePage() {
  const { user, ready } = useAuth()
  const [address, setAddress] = useState<ShippingAddress | null>(null)
  const [draft, setDraft] = useState<ShippingAddress>(EMPTY_ADDRESS)
  const [editing, setEditing] = useState(true)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!ready || !user) {
      return
    }

    let active = true
    setStatus('loading')
    setError('')

    getProfile()
      .then((profile) => {
        if (!active) {
          return
        }

        setAddress(profile.address)
        setDraft(profile.address ?? EMPTY_ADDRESS)
        setEditing(profile.address === null)
        setStatus('ready')
      })
      .catch((caught: unknown) => {
        if (!active) {
          return
        }

        setStatus('error')
        setError(caught instanceof ApiError ? caught.message : 'No pudimos cargar tu perfil.')
      })

    return () => {
      active = false
    }
  }, [ready, user])

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError('')
    setSaved(false)

    try {
      const profile = await updateAddress(draft)
      setAddress(profile.address)
      setDraft(profile.address ?? draft)
      setEditing(false)
      setSaved(true)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No pudimos guardar la dirección.')
    } finally {
      setPending(false)
    }
  }

  if (!ready) {
    return null
  }

  if (!user) {
    return (
      <Page>
        <Title>Perfil</Title>
        <Empty>Ingresá para ver tu dirección de envío.</Empty>
        <ActionLink to="/ingresar" state={{ from: '/perfil' }}>
          Ingresar
        </ActionLink>
      </Page>
    )
  }

  return (
    <Page>
      <Title>Perfil</Title>
      <Email>{user.email}</Email>
      {status === 'loading' ? <Empty>Cargando tu perfil…</Empty> : null}
      {error ? <Alert role="alert">{error}</Alert> : null}
      {saved ? <Note>Dirección guardada.</Note> : null}
      {status === 'ready' && address && !editing ? (
        <>
          <SectionTitle>Dirección de envío</SectionTitle>
          <AddressSummary address={address} />
          <TextButton
            type="button"
            onClick={() => {
              setDraft(address)
              setEditing(true)
              setSaved(false)
            }}
          >
            Editar
          </TextButton>
        </>
      ) : null}
      {status === 'ready' && editing ? (
        <>
          <SectionTitle>Dirección de envío</SectionTitle>
          <AddressForm
            value={draft}
            pending={pending}
            submitLabel="Guardar dirección"
            onChange={setDraft}
            onSubmit={(event) => void handleSave(event)}
          />
        </>
      ) : null}
    </Page>
  )
}

const Page = styled.section`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
`

const Title = styled.h1`
  font-size: 28px;
  font-weight: 500;
`

const SectionTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
`

const Email = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
`

const Empty = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 16px;
`

const Note = styled.p`
  color: ${({ theme }) => theme.color.ink};
  font-size: 14px;
`

const Alert = styled.p`
  color: ${({ theme }) => theme.color.danger};
  font-size: 14px;
`

const ActionLink = styled(Link)`
  color: ${({ theme }) => theme.color.red};
  font-weight: 600;
`

const TextButton = styled.button`
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.color.red};
  font-size: 14px;
  font-weight: 600;

  &:hover {
    color: ${({ theme }) => theme.color.redDark};
  }
`
