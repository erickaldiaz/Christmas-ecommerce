import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { findCategory } from '../../constants/categories.ts'
import type { Product } from '../../types/product.ts'
import { formatPrice } from '../../utils/formatPrice.ts'
import { ProductArt } from './ProductArt.tsx'

type ProductCardProps = {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const category = findCategory(product.category)

  return (
    <Card to={`/producto/${product.id}`}>
      <ArtFrame>
        <ProductArt motif={product.motif} label={product.name} />
      </ArtFrame>
      <Category>{category?.name}</Category>
      <Name>{product.name}</Name>
      <Summary>{product.summary}</Summary>
      <Price>{formatPrice(product.price)}</Price>
      <Stock>{product.stock} en stock</Stock>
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

const Stock = styled.p`
  color: ${({ theme }) => theme.color.pine};
  font-size: 13px;
`
