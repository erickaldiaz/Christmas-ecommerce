import { Link } from 'react-router-dom'
import styled from 'styled-components'
import type { Product } from '../../types/product.ts'
import { formatPrice } from '../../utils/formatPrice.ts'

type ProductCardProps = {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const stockLabel = product.stock === 1 ? '1 en stock' : `${product.stock} en stock`

  return (
    <Card to={`/producto/${product.slug}`}>
      <Image src={product.imageUrl} alt={product.name} />
      <Category>{product.categoryLabel}</Category>
      <Name>{product.name}</Name>
      <Summary>{product.description}</Summary>
      <Price>{formatPrice(product.priceCents)}</Price>
      <Stock $available={product.stock > 0}>{product.stock > 0 ? stockLabel : 'Sin stock'}</Stock>
    </Card>
  )
}

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: 8px;

  &:hover h2 {
    color: ${({ theme }) => theme.color.red};
  }
`

const Image = styled.img`
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
`

const Category = styled.p`
  margin-top: 8px;
  color: ${({ theme }) => theme.color.muted};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
`

const Name = styled.h2`
  font-size: 18px;
  font-weight: 600;
`

const Summary = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
`

const Price = styled.p`
  font-size: 16px;
  font-weight: 600;
`

const Stock = styled.p<{ $available: boolean }>`
  color: ${({ theme, $available }) => ($available ? theme.color.pine : theme.color.danger)};
  font-size: 13px;
`
