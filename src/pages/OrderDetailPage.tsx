import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import styled from 'styled-components'
import { AddressSummary } from '../components/profile/AddressForm.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { ApiError } from '../services/api.ts'
import { getOrder } from '../services/orders.ts'
import type { CustomerOrder, OrderStatus } from '../services/orders.ts'
import { formatPrice } from '../utils/formatPrice.ts'

const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'Pago pendiente',
  PAID: 'Pagada',
  CANCELLED: 'Cancelada',
}

const dateFormat = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function OrderDetailPage() {
  const { orderId = '' } = useParams()
  const { user, ready } = useAuth()
  const [order, setOrder] = useState<CustomerOrder | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!ready || !user || !orderId) {
      return
    }

    let active = true
    setStatus('loading')
    setError('')
    setOrder(null)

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
        setError(caught instanceof ApiError ? caught.message : 'No pudimos cargar el pedido.')
      })

    return () => {
      active = false
    }
  }, [ready, user, orderId])

  if (!ready) {
    return null
  }

  if (!user) {
    return (
      <Page>
        <Title>Pedido</Title>
        <Empty>Ingresá para ver tus compras.</Empty>
        <ActionLink to="/ingresar" state={{ from: `/pedidos/${orderId}` }}>
          Ingresar
        </ActionLink>
      </Page>
    )
  }

  return (
    <Page>
      <Title>Pedido</Title>
      {status === 'loading' ? <Empty>Cargando el pedido…</Empty> : null}
      {error ? <Alert role="alert">{error}</Alert> : null}
      {status === 'ready' && order ? (
        <>
          <Meta>{dateFormat.format(new Date(order.createdAt))}</Meta>
          <Status>{STATUS_LABEL[order.status]}</Status>
          <SectionTitle>Dirección de envío</SectionTitle>
          {order.shippingAddress.street ? (
            <AddressSummary address={order.shippingAddress} />
          ) : (
            <Empty>Este pedido no tiene dirección cargada.</Empty>
          )}
          <List>
            {order.items.map((item) => (
              <Item key={item.id}>
                <Details>
                  <ProductName>{item.productName}</ProductName>
                  <Meta>
                    {item.quantity} × {formatPrice(item.unitPriceCents)}
                  </Meta>
                </Details>
                <LineTotal>{formatPrice(item.lineTotalCents)}</LineTotal>
              </Item>
            ))}
          </List>
          {order.coupon ? <Note>Cupón {order.coupon.code} aplicado</Note> : null}
          {order.discountCents > 0 ? (
            <TotalRow>
              <TotalLabel>Descuento</TotalLabel>
              <TotalValue>{formatPrice(order.discountCents)}</TotalValue>
            </TotalRow>
          ) : null}
          <TotalRow>
            <TotalLabel>Total</TotalLabel>
            <TotalValue>{formatPrice(order.totalCents)}</TotalValue>
          </TotalRow>
          {order.status === 'PENDING_PAYMENT' ? (
            <Note>El pago queda confirmado cuando la pasarela avisa al servidor.</Note>
          ) : null}
        </>
      ) : null}
      <ActionLink to="/pedidos">Volver a mis pedidos</ActionLink>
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

const Status = styled.p`
  font-size: 16px;
  font-weight: 600;
`

const SectionTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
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

const ActionLink = styled(Link)`
  color: ${({ theme }) => theme.color.red};
  font-weight: 600;
`

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
`

const Item = styled.li`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding-bottom: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
`

const Details = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const ProductName = styled.p`
  font-size: 18px;
  font-weight: 600;
`

const Meta = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
`

const LineTotal = styled.p`
  font-size: 16px;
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
