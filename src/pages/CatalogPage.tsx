import { Link, useSearchParams } from 'react-router-dom'
import styled from 'styled-components'
import { CatalogSearch } from '../components/catalog/CatalogSearch.tsx'
import { ProductCard } from '../components/catalog/ProductCard.tsx'
import { findCategory } from '../constants/categories.ts'
import { filterProducts, productCountLabel } from '../services/catalog.ts'

export function CatalogPage() {
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''
  const categoryParam = params.get('categoria')
  const category = findCategory(categoryParam)
  const unknownCategory = Boolean(categoryParam) && !category
  const products = unknownCategory
    ? []
    : filterProducts({
        query,
        categorySlug: category?.slug ?? null,
      })
  const hasFilters = query.trim().length > 0 || Boolean(categoryParam)

  return (
    <Page>
      <Header>
        <Intro>
          <Title>{category ? category.name : 'Catálogo'}</Title>
          <Count aria-live="polite">{productCountLabel(products.length)}</Count>
          {query.trim() ? <QueryNote>Resultados para “{query.trim()}”.</QueryNote> : null}
        </Intro>
        <CatalogSearch />
      </Header>
      {products.length > 0 ? (
        <Grid>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </Grid>
      ) : (
        <Empty>
          <EmptyTitle>No hay productos para esa búsqueda.</EmptyTitle>
          {hasFilters ? <ClearLink to="/catalogo">Ver todo el catálogo</ClearLink> : null}
        </Empty>
      )}
    </Page>
  )
}

const Page = styled.section`
  display: flex;
  flex-direction: column;
  gap: 28px;
`

const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 24px;
`

const Intro = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const Title = styled.h1`
  font-size: 28px;
  font-weight: 500;
`

const Count = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
`

const QueryNote = styled.p`
  font-size: 15px;
`

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px 24px;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`

const Empty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 0 24px;
`

const EmptyTitle = styled.p`
  font-size: 16px;
`

const ClearLink = styled(Link)`
  color: ${({ theme }) => theme.color.red};
  font-size: 14px;
  font-weight: 600;
`
