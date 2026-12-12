import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import styled from 'styled-components'
import { ProductReviews } from '../components/reviews/ProductReviews.tsx'
import { findCategory } from '../constants/categories.ts'
import { useAuth } from '../hooks/useAuth.ts'
import { ApiError } from '../services/api.ts'
import { addCartItem } from '../services/cart.ts'
import { getProduct } from '../services/catalog.ts'
import type { Product } from '../types/product.ts'
import { formatPrice } from '../utils/formatPrice.ts'

export function ProductPage() {
  const { productId } = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!productId) {
      setStatus('missing')
      setProduct(null)
      return
    }

    let active = true
    setStatus('loading')
    setError('')

    getProduct(productId)
      .then((nextProduct) => {
        if (!active) {
          return
        }

        setProduct(nextProduct)
        setStatus('ready')
      })
      .catch((caught: unknown) => {
        if (!active) {
          return
        }

        setProduct(null)

        if (caught instanceof ApiError && caught.status === 404) {
          setStatus('missing')
          return
        }

        setStatus('error')
        setError(caught instanceof ApiError ? caught.message : 'No pudimos cargar el producto.')
      })

    return () => {
      active = false
    }
  }, [productId])

  if (status === 'loading') {
    return (
      <Missing>
        <MissingTitle>Cargando el producto…</MissingTitle>
      </Missing>
    )
  }

  if (status === 'error') {
    return (
      <Missing>
        <MissingTitle role="alert">{error}</MissingTitle>
        <BackLink to="/catalogo">Volver al catálogo</BackLink>
      </Missing>
    )
  }

  if (status === 'missing' || !product) {
    return (
      <Missing>
        <MissingTitle>No encontramos ese producto.</MissingTitle>
        <BackLink to="/catalogo">Volver al catálogo</BackLink>
      </Missing>
    )
  }

  const category = findCategory(product.category)
  const stockLabel = product.stock === 1 ? '1 en stock' : `${product.stock} en stock`

  return (
    <Page>
      <BackLink to="/catalogo">Volver al catálogo</BackLink>
      <Layout>
        <Image src={product.imageUrl} alt={product.name} />
        <Info>
          {category ? (
            <Category to={`/catalogo?categoria=${category.slug}`}>{category.name}</Category>
          ) : (
            <CategoryLabel>{product.categoryLabel}</CategoryLabel>
          )}
          <Title>{product.name}</Title>
          <Summary>{product.description}</Summary>
          <Price>{formatPrice(product.priceCents)}</Price>
          <Stock $available={product.stock > 0}>
            {product.stock > 0 ? stockLabel : 'Sin stock'}
          </Stock>
          <AddToCart product={product} />
        </Info>
      </Layout>
      <ProductReviews productId={product.slug} />
    </Page>
  )
}

const Page = styled.section`
  display: flex;
  flex-direction: column;
  gap: 24px;
`

const BackLink = styled(Link)`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
  font-weight: 600;

  &:hover {
    color: ${({ theme }) => theme.color.red};
  }
`

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 40px;
  align-items: center;

  @media (max-width: 800px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
`

const Image = styled.img`
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
`

const Info = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
`

const Category = styled(Link)`
  color: ${({ theme }) => theme.color.muted};
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;

  &:hover {
    color: ${({ theme }) => theme.color.red};
  }
`

const CategoryLabel = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
`

const Title = styled.h1`
  font-size: 36px;
  font-weight: 600;
  letter-spacing: -0.02em;

  @media (max-width: 720px) {
    font-size: 30px;
  }
`

const Summary = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 16px;
`

const Price = styled.p`
  font-size: 24px;
  font-weight: 600;
`

const Stock = styled.p<{ $available: boolean }>`
  color: ${({ theme, $available }) => ($available ? theme.color.pine : theme.color.danger)};
  font-size: 15px;
  font-weight: 600;
`

const Missing = styled.section`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
`

const MissingTitle = styled.h1`
  font-size: 28px;
  font-weight: 500;
`

function AddToCart({ product }: { product: Product }) {
  const { user, ready } = useAuth()
  const [quantity, setQuantity] = useState(1)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setQuantity(1)
    setMessage('')
    setError('')
  }, [product.id])

  if (!ready) {
    return null
  }

  if (!user) {
    return (
      <LoginLink to="/ingresar" state={{ from: `/producto/${product.slug}` }}>
        Ingresá para agregar al carrito
      </LoginLink>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage('')
    setError('')

    try {
      await addCartItem(product.slug, quantity)
      setMessage('Agregado al carrito')
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No pudimos agregar el producto.')
    } finally {
      setPending(false)
    }
  }

  return (
    <AddForm onSubmit={handleSubmit}>
      {product.stock > 0 ? (
        <QuantityField>
          <QuantityLabel htmlFor="cart-quantity">Cantidad</QuantityLabel>
          <QuantityInput
            id="cart-quantity"
            type="number"
            min={1}
            max={product.stock}
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
            required
          />
        </QuantityField>
      ) : null}
      <AddButton type="submit" disabled={pending || product.stock < 1}>
        {product.stock < 1 ? 'Sin stock' : pending ? 'Agregando…' : 'Agregar al carrito'}
      </AddButton>
      {message ? (
        <Added>
          {message}. <CartLink to="/carrito">Ver carrito</CartLink>
        </Added>
      ) : null}
      {error ? <AddError role="alert">{error}</AddError> : null}
    </AddForm>
  )
}

const AddForm = styled.form`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  margin-top: 8px;
`

const QuantityField = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

const QuantityLabel = styled.label`
  font-size: 13px;
  font-weight: 600;
`

const QuantityInput = styled.input`
  width: 72px;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
  color: ${({ theme }) => theme.color.ink};
`

const AddButton = styled.button`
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

const LoginLink = styled(Link)`
  margin-top: 8px;
  color: ${({ theme }) => theme.color.red};
  font-size: 14px;
  font-weight: 600;
`

const Added = styled.p`
  font-size: 14px;
`

const CartLink = styled(Link)`
  color: ${({ theme }) => theme.color.red};
  font-weight: 600;
`

const AddError = styled.p`
  color: ${({ theme }) => theme.color.danger};
  font-size: 14px;
`
