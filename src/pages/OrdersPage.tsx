import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '../hooks/useAuth.ts'
import { ApiError } from '../services/api.ts'
import { listOrders } from '../services/orders.ts'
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

export function OrdersPage() {
  const { user, ready } = useAuth()
  const [orders, setOrders] = useState<CustomerOrder[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!ready || !user) {
      return
    }

    let active = true
    setStatus('loading')
    setError('')

    listOrders()
      .then((result) => {
        if (!active) {
          return
        }

        setOrders(result.orders)
        setStatus('ready')
      })
      .catch((caught: unknown) => {
        if (!active) {
          return
        }

        setStatus('error')
        setError(caught instanceof ApiError ? caught.message : 'No pudimos cargar tus pedidos.')
      })

    return () => {
      active = false
    }
  }, [ready, user])

  if (!ready) {
    return null
  }

  if (!user) {
    return (
      <Page>
        <Title>Mis pedidos</Title>
        <Empty>Ingresá para ver tus compras.</Empty>
        <ActionLink to="/ingresar" state={{ from: '/pedidos' }}>
          Ingresar
        </ActionLink>
      </Page>
    )
  }

  return (
    <Page>
      <Title>Mis pedidos</Title>
      {status === 'loading' ? <Empty>Cargando tus pedidos…</Empty> : null}
      {error ? <Alert role="alert">{error}</Alert> : null}
      {status === 'ready' && orders.length === 0 ? (
        <Empty>
          Todavía no tenés pedidos. <ActionLink to="/catalogo">Ver el catálogo</ActionLink>
        </Empty>
      ) : null}
      {status === 'ready' && orders.length > 0 ? (
        <List>
          {orders.map((order) => (
            <Item key={order.id}>
              <Details>
                <Name to={`/pedidos/${order.id}`}>{dateFormat.format(new Date(order.createdAt))}</Name>
                <Meta>{STATUS_LABEL[order.status]}</Meta>
                <Meta>
                  {order.items.length === 1 ? '1 producto' : `${order.items.length} productos`}
                  {order.coupon ? ` · Cupón ${order.coupon.code}` : ''}
                </Meta>
              </Details>
              <Total>{formatPrice(order.totalCents)}</Total>
            </Item>
          ))}
        </List>
      ) : null}
    </Page>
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

const Total = styled.p`
  font-size: 18px;
  font-weight: 600;
`
