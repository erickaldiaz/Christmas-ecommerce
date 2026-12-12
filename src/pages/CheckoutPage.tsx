import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import styled from 'styled-components'
import { AddressForm, AddressSummary } from '../components/profile/AddressForm.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { ApiError } from '../services/api.ts'
import { getCart } from '../services/cart.ts'
import type { Cart } from '../services/cart.ts'
import { getOrder, isSafePaymentUrl, startCheckout } from '../services/checkout.ts'
import type { OrderStatus } from '../services/checkout.ts'
import type { CustomerOrder, ShippingAddress } from '../services/orders.ts'
import { getProfile, updateAddress } from '../services/profile.ts'
import { formatPrice } from '../utils/formatPrice.ts'

const EMPTY_CART: Cart = {
  items: [],
  subtotalCents: 0,
  discountCents: 0,
  totalCents: 0,
  coupon: null,
}

const STATUS_TITLE: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'Pago pendiente',
  PAID: 'Pago confirmado',
  CANCELLED: 'Pago cancelado',
}

const STATUS_COPY: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'Esperamos la confirmación de la pasarela. Esta pantalla no marca la compra como pagada.',
  PAID: 'La pasarela confirmó el pago y el servidor marcó la orden como pagada.',
  CANCELLED: 'La pasarela no confirmó el pago.',
}

const ORDER_POLL_MS = 4000

const EMPTY_ADDRESS: ShippingAddress = {
  street: '',
  city: '',
  province: '',
  postalCode: '',
}

export function CheckoutPage() {
  const { user, ready } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const orderId = params.get('orden')
  const [cart, setCart] = useState<Cart>(EMPTY_CART)
  const [order, setOrder] = useState<CustomerOrder | null>(null)
  const [address, setAddress] = useState<ShippingAddress | null>(null)
  const [draft, setDraft] = useState<ShippingAddress>(EMPTY_ADDRESS)
  const [editingAddress, setEditingAddress] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [addressPending, setAddressPending] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!ready || !user || orderId) {
      return
    }

    let active = true
    setStatus('loading')
    setError('')
    setOrder(null)

    Promise.all([getCart(), getProfile()])
      .then(([nextCart, profile]) => {
        if (!active) {
          return
        }

        setCart(nextCart)
        setAddress(profile.address)
        setDraft(profile.address ?? EMPTY_ADDRESS)
        setEditingAddress(profile.address === null)
        setConfirmed(false)
        setStatus('ready')
      })
      .catch((caught: unknown) => {
        if (!active) {
          return
        }

        setStatus('error')
        setError(caught instanceof ApiError ? caught.message : 'No pudimos cargar el carrito.')
      })

    return () => {
      active = false
    }
  }, [ready, user, orderId])

  useEffect(() => {
    if (!ready || !user || !orderId) {
      return
    }

    let active = true
    setStatus('loading')
    setError('')

    getOrder(orderId)
      .then((nextOrder) => {
        if (!active) {
          return
        }

        setOrder(nextOrder)
        setStatus('ready')
      })
      .catch((caught: unknown) => {
        if (!active) {
          return
        }

        setStatus('error')
        setError(caught instanceof ApiError ? caught.message : 'No pudimos consultar el pago.')
      })

    return () => {
      active = false
    }
  }, [ready, user, orderId])

  useEffect(() => {
    if (!orderId || order?.status !== 'PENDING_PAYMENT') {
      return
    }

    const timer = window.setInterval(() => {
      void getOrder(orderId)
        .then(setOrder)
        .catch(() => undefined)
    }, ORDER_POLL_MS)

    return () => {
      window.clearInterval(timer)
    }
  }, [orderId, order?.status])

  async function handleSaveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAddressPending(true)
    setError('')

    try {
      const profile = await updateAddress(draft)
      setAddress(profile.address)
      setDraft(profile.address ?? draft)
      setEditingAddress(false)
      setConfirmed(false)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No pudimos guardar la dirección.')
    } finally {
      setAddressPending(false)
    }
  }

  async function handlePay() {
    setPending(true)
    setError('')

    try {
      const created = await startCheckout()

      if (
        created.status === 'PENDING_PAYMENT' &&
        created.paymentUrl &&
        isSafePaymentUrl(created.paymentUrl)
      ) {
        window.location.assign(created.paymentUrl)
        return
      }

      setOrder(created)
      navigate(`/pago?orden=${encodeURIComponent(created.id)}`, { replace: true })
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No pudimos iniciar el pago.')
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
        <Title>Pago</Title>
        <Empty>Ingresá para pagar.</Empty>
        <ActionLink to="/ingresar" state={{ from: '/pago' }}>
          Ingresar
        </ActionLink>
      </Page>
    )
  }

  return (
    <Page>
      <Title>Pago</Title>
      {status === 'loading' ? <Empty>Cargando el pago…</Empty> : null}
      {error ? <Alert role="alert">{error}</Alert> : null}
      {status === 'ready' && order ? <OrderResult order={order} /> : null}
      {status === 'ready' && !order && cart.items.length === 0 ? (
        <Empty>
          Tu carrito está vacío. <ActionLink to="/catalogo">Ver el catálogo</ActionLink>
        </Empty>
      ) : null}
      {status === 'ready' && !order && cart.items.length > 0 ? (
        <>
          <List>
            {cart.items.map((item) => (
              <Item key={item.id}>
                <Thumb src={item.product.imageUrl} alt="" />
                <Details>
                  <Name to={`/producto/${item.product.slug}`}>{item.product.name}</Name>
                  <Meta>
                    {item.quantity} × {formatPrice(item.product.priceCents)}
                  </Meta>
                </Details>
                <LineTotal>{formatPrice(item.lineTotalCents)}</LineTotal>
              </Item>
            ))}
          </List>
          {cart.coupon ? <CouponApplied>Cupón {cart.coupon.code} aplicado</CouponApplied> : null}
          {cart.discountCents > 0 ? (
            <TotalRow>
              <TotalLabel>Descuento</TotalLabel>
              <TotalValue>{formatPrice(cart.discountCents)}</TotalValue>
            </TotalRow>
          ) : null}
          <TotalRow>
            <TotalLabel>Total</TotalLabel>
            <TotalValue>{formatPrice(cart.totalCents)}</TotalValue>
          </TotalRow>
          <SectionTitle>Dirección de envío</SectionTitle>
          {address && !editingAddress ? (
            <>
              <AddressSummary address={address} />
              <TextButton
                type="button"
                onClick={() => {
                  setDraft(address)
                  setEditingAddress(true)
                  setConfirmed(false)
                }}
              >
                Actualizar
              </TextButton>
              <ConfirmLabel>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(event) => setConfirmed(event.target.checked)}
                />
                Confirmo esta dirección de envío
              </ConfirmLabel>
            </>
          ) : (
            <>
              <Note>Guardá la dirección en tu perfil antes de pagar.</Note>
              <AddressForm
                value={draft}
                pending={addressPending}
                submitLabel="Guardar dirección"
                onChange={setDraft}
                onSubmit={(event) => void handleSaveAddress(event)}
              />
            </>
          )}
          <Note>El total sale del servidor. La compra queda pagada cuando la pasarela lo confirma.</Note>
          <PayButton
            type="button"
            disabled={pending || !address || editingAddress || !confirmed}
            onClick={() => void handlePay()}
          >
            {pending ? 'Iniciando el pago…' : 'Pagar'}
          </PayButton>
          <ActionLink to="/carrito">Volver al carrito</ActionLink>
        </>
      ) : null}
    </Page>
  )
}

function OrderResult({ order }: { order: CustomerOrder }) {
  const paymentUrl =
    order.status === 'PENDING_PAYMENT' && order.paymentUrl && isSafePaymentUrl(order.paymentUrl)
      ? order.paymentUrl
      : null

  return (
    <>
      <StatusTitle>{STATUS_TITLE[order.status]}</StatusTitle>
      <Empty>{STATUS_COPY[order.status]}</Empty>
      <SectionTitle>Dirección de envío</SectionTitle>
      <AddressSummary address={order.shippingAddress} />
      <TotalRow>
        <TotalLabel>Total</TotalLabel>
        <TotalValue>{formatPrice(order.totalCents)}</TotalValue>
      </TotalRow>
      {paymentUrl ? <PaymentLink href={paymentUrl}>Continuar al pago</PaymentLink> : null}
      <ActionLink to="/pedidos">Ver mis pedidos</ActionLink>
      {order.status === 'PAID' ? <ActionLink to="/catalogo">Volver al catálogo</ActionLink> : null}
      {order.status !== 'PAID' ? <ActionLink to="/carrito">Volver al carrito</ActionLink> : null}
    </>
  )
}

const Page = styled.section`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 24px;
`

const Title = styled.h1`
  font-size: 28px;
  font-weight: 500;
`

const StatusTitle = styled.h2`
  font-size: 22px;
  font-weight: 500;
`

const Empty = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 16px;
`

const Alert = styled.p`
  color: ${({ theme }) => theme.color.danger};
  font-size: 14px;
`

const Note = styled.p`
  max-width: 460px;
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
`

const SectionTitle = styled.h2`
  font-size: 18px;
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

const ConfirmLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
`

const ActionLink = styled(Link)`
  color: ${({ theme }) => theme.color.red};
  font-weight: 600;
`

const PaymentLink = styled.a`
  padding: 13px 18px;
  background: ${({ theme }) => theme.color.red};
  color: ${({ theme }) => theme.color.white};
  font-weight: 600;

  &:hover {
    background: ${({ theme }) => theme.color.redDark};
  }
`

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
`

const Item = styled.li`
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) auto;
  gap: 16px;
  align-items: center;
  width: 100%;
  padding-bottom: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
`

const Thumb = styled.img`
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
`

const Details = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

const Name = styled(Link)`
  font-size: 18px;
  font-weight: 600;

  &:hover {
    color: ${({ theme }) => theme.color.red};
  }
`

const Meta = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
`

const LineTotal = styled.p`
  font-size: 16px;
  font-weight: 600;
`

const CouponApplied = styled.p`
  align-self: flex-end;
  font-size: 14px;
  font-weight: 600;
`

const TotalRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 16px;
  align-self: flex-end;
`

const TotalLabel = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`

const TotalValue = styled.p`
  font-size: 24px;
  font-weight: 600;
`

const PayButton = styled.button`
  align-self: flex-end;
  padding: 13px 18px;
  border: 0;
  background: ${({ theme }) => theme.color.red};
  color: ${({ theme }) => theme.color.white};
  font-weight: 600;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.color.redDark};
  }

  &:disabled {
    opacity: 0.7;
  }
`
