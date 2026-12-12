import { Link, useParams } from 'react-router-dom'
import styled from 'styled-components'
import { ProductArt } from '../components/catalog/ProductArt.tsx'
import { findCategory } from '../constants/categories.ts'
import { findProduct } from '../services/catalog.ts'
import { formatPrice } from '../utils/formatPrice.ts'

export function ProductPage() {
  const { productId } = useParams()
  const product = productId ? findProduct(productId) : null

  if (!product) {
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
        <ArtFrame>
          <ProductArt motif={product.motif} label={product.name} />
        </ArtFrame>
        <Info>
          {category ? (
            <Category to={`/catalogo?categoria=${category.slug}`}>{category.name}</Category>
          ) : null}
          <Title>{product.name}</Title>
          <Summary>{product.summary}</Summary>
          <Price>{formatPrice(product.price)}</Price>
          <Stock $available={product.stock > 0}>
            {product.stock > 0 ? stockLabel : 'Sin stock'}
          </Stock>
        </Info>
      </Layout>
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

const ArtFrame = styled.div`
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.color.line};
  line-height: 0;

  svg {
    width: 100%;
    height: auto;
    display: block;
  }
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
