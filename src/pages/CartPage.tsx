import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '../hooks/useAuth.ts'
import { ApiError } from '../services/api.ts'
import { applyCoupon, getCart, removeCartItem, updateCartItem } from '../services/cart.ts'
import type { Cart } from '../services/cart.ts'
import { formatPrice } from '../utils/formatPrice.ts'

const EMPTY_CART: Cart = {
  items: [],
  subtotalCents: 0,
  discountCents: 0,
  totalCents: 0,
  coupon: null,
}

export function CartPage() {
  const { user, ready } = useAuth()
  const [cart, setCart] = useState<Cart>(EMPTY_CART)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState('')
  const [pendingItemId, setPendingItemId] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [couponPending, setCouponPending] = useState(false)

  useEffect(() => {
    if (!ready || !user) {
      return
    }

    let active = true
    setStatus('loading')
    setError('')

    getCart()
      .then((nextCart) => {
        if (!active) {
          return
        }

        setCart(nextCart)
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
  }, [ready, user])

  async function handleQuantity(event: FormEvent<HTMLFormElement>, itemId: string) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const quantity = Number(data.get('quantity'))
    setPendingItemId(itemId)
    setError('')

    try {
      setCart(await updateCartItem(itemId, quantity))
      setStatus('ready')
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No pudimos actualizar la cantidad.')
    } finally {
      setPendingItemId('')
    }
  }

  async function handleRemove(itemId: string) {
    setPendingItemId(itemId)
    setError('')

    try {
      setCart(await removeCartItem(itemId))
      setStatus('ready')
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No pudimos quitar el producto.')
    } finally {
      setPendingItemId('')
    }
  }

  async function handleCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCouponPending(true)
    setError('')

    try {
      const nextCart = await applyCoupon(couponCode)
      setCart(nextCart)
      setStatus('ready')
      setCouponCode('')
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No pudimos aplicar el cupón.')
    } finally {
      setCouponPending(false)
    }
  }

  if (!ready) {
    return null
  }

  if (!user) {
    return (
      <Page>
        <Title>Carrito</Title>
        <Empty>Ingresá para ver tu carrito.</Empty>
        <ActionLink to="/ingresar" state={{ from: '/carrito' }}>
          Ingresar
        </ActionLink>
      </Page>
    )
  }

  return (
    <Page>
      <Title>Carrito</Title>
      {status === 'loading' ? <Empty>Cargando el carrito…</Empty> : null}
      {error ? <Alert role="alert">{error}</Alert> : null}
      {status === 'ready' && cart.items.length === 0 ? (
        <Empty>
          Tu carrito está vacío. <ActionLink to="/catalogo">Ver el catálogo</ActionLink>
        </Empty>
      ) : null}
      {status === 'ready' && cart.items.length > 0 ? (
        <>
          <List>
            {cart.items.map((item) => (
              <Item key={item.id}>
                <Thumb src={item.product.imageUrl} alt={item.product.name} />
                <Details>
                  <Name to={`/producto/${item.product.slug}`}>{item.product.name}</Name>
                  <Meta>{formatPrice(item.product.priceCents)} cada uno</Meta>
                  <Actions>
                    <QuantityForm onSubmit={(event) => void handleQuantity(event, item.id)}>
                      <QuantityLabel htmlFor={`qty-${item.id}`}>Cantidad</QuantityLabel>
                      <QuantityInput
                        id={`qty-${item.id}`}
                        name="quantity"
                        type="number"
                        min={1}
                        max={item.product.stock}
                        defaultValue={item.quantity}
                        key={`${item.id}-${item.quantity}`}
                        required
                      />
                      <TextButton type="submit" disabled={pendingItemId === item.id}>
                        Actualizar
                      </TextButton>
                    </QuantityForm>
                    <TextButton
                      type="button"
                      disabled={pendingItemId === item.id}
                      onClick={() => void handleRemove(item.id)}
                    >
                      Quitar
                    </TextButton>
                  </Actions>
                </Details>
                <LineTotal>{formatPrice(item.lineTotalCents)}</LineTotal>
              </Item>
            ))}
          </List>
          {cart.coupon ? (
            <CouponApplied>Cupón {cart.coupon.code} aplicado</CouponApplied>
          ) : (
            <CouponForm onSubmit={(event) => void handleCoupon(event)}>
              <CouponLabel htmlFor="coupon-code">Cupón</CouponLabel>
              <CouponInput
                id="coupon-code"
                name="code"
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value)}
                placeholder="Código"
                autoComplete="off"
                required
              />
              <TextButton type="submit" disabled={couponPending}>
                {couponPending ? 'Aplicando…' : 'Aplicar'}
              </TextButton>
            </CouponForm>
          )}
          {cart.coupon ? (
            <TotalRow>
              <TotalLabel>Descuento</TotalLabel>
              <TotalValue>{formatPrice(cart.discountCents)}</TotalValue>
            </TotalRow>
          ) : null}
          <TotalRow>
            <TotalLabel>Total</TotalLabel>
            <TotalValue>{formatPrice(cart.totalCents)}</TotalValue>
          </TotalRow>
          <PayLink to="/pago">Pagar</PayLink>
        </>
      ) : null}
    </Page>
  )
}

const Page = styled.section`
  display: flex;
  flex-direction: column;
  gap: 24px;
`

const Title = styled.h1`
  font-size: 28px;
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

const ActionLink = styled(Link)`
  color: ${({ theme }) => theme.color.red};
  font-weight: 600;
`

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;
`

const Item = styled.li`
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) auto;
  gap: 16px;
  align-items: center;
  padding-bottom: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.color.line};

  @media (max-width: 640px) {
    grid-template-columns: 72px minmax(0, 1fr);
  }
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
  align-items: flex-start;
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

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
`

const QuantityForm = styled.form`
  display: flex;
  align-items: center;
  gap: 8px;
`

const QuantityLabel = styled.label`
  color: ${({ theme }) => theme.color.muted};
  font-size: 13px;
  font-weight: 600;
`

const QuantityInput = styled.input`
  width: 72px;
  padding: 8px 10px;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
  color: ${({ theme }) => theme.color.ink};
`

const TextButton = styled.button`
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.color.red};
  font-size: 14px;
  font-weight: 600;

  &:hover:not(:disabled) {
    color: ${({ theme }) => theme.color.redDark};
  }

  &:disabled {
    opacity: 0.6;
  }
`

const LineTotal = styled.p`
  font-size: 16px;
  font-weight: 600;

  @media (max-width: 640px) {
    grid-column: 2;
  }
`

const TotalRow = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  gap: 16px;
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

const PayLink = styled(Link)`
  align-self: flex-end;
  padding: 13px 18px;
  background: ${({ theme }) => theme.color.red};
  color: ${({ theme }) => theme.color.white};
  font-weight: 600;

  &:hover {
    background: ${({ theme }) => theme.color.redDark};
  }
`

const CouponForm = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
`

const CouponLabel = styled.label`
  color: ${({ theme }) => theme.color.muted};
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`

const CouponInput = styled.input`
  width: 160px;
  padding: 8px 10px;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
  color: ${({ theme }) => theme.color.ink};
  text-transform: uppercase;
`

const CouponApplied = styled.p`
  text-align: right;
  color: ${({ theme }) => theme.color.ink};
  font-size: 14px;
  font-weight: 600;
`
