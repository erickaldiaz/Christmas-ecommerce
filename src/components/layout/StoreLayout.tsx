import { Link, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import styled from 'styled-components'
import { CHRISTMAS_CATEGORIES } from '../../constants/categories.ts'
import { useAuth } from '../../hooks/useAuth.ts'

export function StoreLayout() {
  const { user, ready, bootError, logout } = useAuth()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const activeCategory = params.get('categoria')
  const onCatalog = pathname === '/catalogo'

  function catalogHref(category?: string) {
    const next = new URLSearchParams()
    const query = params.get('q')

    if (query) {
      next.set('q', query)
    }

    if (category) {
      next.set('categoria', category)
    }

    const search = next.toString()
    return search ? `/catalogo?${search}` : '/catalogo'
  }

  return (
    <Shell>
      <PromoBar>Decoración de temporada para vestir la casa en Navidad.</PromoBar>
      <Header>
        <Greeting>Bienvenidos</Greeting>
        <Logo to="/">
          <Stars aria-hidden="true">★ ★ ★</Stars>
          Erizo Noel
        </Logo>
        <Account>
          {ready && user ? <AccountLink to="/perfil">Perfil</AccountLink> : null}
          <AccountLink to="/pedidos">Pedidos</AccountLink>
          <AccountLink to="/carrito">Carrito</AccountLink>
          {ready && user ? (
            <>
              <AccountEmail title={user.email}>{user.email}</AccountEmail>
              <TextButton
                type="button"
                onClick={() => {
                  void logout().catch(() => undefined)
                }}
              >
                Salir
              </TextButton>
            </>
          ) : null}
          {ready && !user ? (
            <>
              <AccountLink to="/ingresar">Ingresar</AccountLink>
              <AccountLink to="/registro">Crear cuenta</AccountLink>
            </>
          ) : null}
        </Account>
        {bootError ? <BootError role="alert">{bootError}</BootError> : null}
      </Header>
      <CategoryNav aria-label="Categorías de Navidad">
        <CategoryLink to={catalogHref()} $active={onCatalog && !activeCategory}>
          Todos
        </CategoryLink>
        {CHRISTMAS_CATEGORIES.map((category) => (
          <CategoryLink
            key={category.slug}
            to={catalogHref(category.slug)}
            $active={onCatalog && activeCategory === category.slug}
          >
            {category.name}
          </CategoryLink>
        ))}
      </CategoryNav>
      <Main>
        <Outlet />
      </Main>
      <Footer>
        <FooterBrand>Erizo Noel</FooterBrand>
        <FooterText>Tienda de decoración navideña.</FooterText>
      </Footer>
    </Shell>
  )
}

const Shell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`

const PromoBar = styled.p`
  margin: 0;
  padding: 10px 16px;
  text-align: center;
  background: ${({ theme }) => theme.color.promo};
  color: ${({ theme }) => theme.color.ink};
  font-size: 13px;
  letter-spacing: 0.01em;
`

const Greeting = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
  font-weight: 300;
`

const Header = styled.header`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: min(${({ theme }) => theme.layout.content}, calc(100% - 32px));
  margin: 0 auto;
  padding: 22px 0 16px;
`

const Logo = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  color: ${({ theme }) => theme.color.red};
  font-family: ${({ theme }) => theme.font.display};
  font-size: 58px;
  line-height: 0.8;

  @media (max-width: 720px) {
    font-size: 48px;
  }

  @media (max-width: 420px) {
    font-size: 36px;
  }
`

const Stars = styled.span`
  font-family: ${({ theme }) => theme.font.body};
  font-size: 11px;
  letter-spacing: 0.35em;
`

const BootError = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.color.danger};
  font-size: 13px;
  text-align: center;
`

const Account = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
`

const AccountLink = styled(Link)`
  color: ${({ theme }) => theme.color.ink};
  font-size: 14px;

  &:hover {
    color: ${({ theme }) => theme.color.red};
  }
`

const AccountEmail = styled.span`
  max-width: 220px;
  overflow: hidden;
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const TextButton = styled.button`
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.color.red};
  font-size: 14px;

  &:hover {
    color: ${({ theme }) => theme.color.redDark};
  }
`

const CategoryNav = styled.nav`
  display: flex;
  justify-content: center;
  gap: 28px;
  padding: 14px 16px;
  border-top: 1px solid ${({ theme }) => theme.color.line};
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
  overflow-x: auto;

  @media (max-width: 720px) {
    justify-content: flex-start;
  }
`

const CategoryLink = styled(Link)<{ $active: boolean }>`
  color: ${({ theme, $active }) => ($active ? theme.color.red : theme.color.muted)};
  font-size: 12px;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;

  &:hover {
    color: ${({ theme }) => theme.color.red};
  }
`

const Main = styled.main`
  width: min(${({ theme }) => theme.layout.content}, calc(100% - 32px));
  margin: 0 auto;
  padding: 36px 0 64px;
  flex: 1;
`

const Footer = styled.footer`
  padding: 28px 16px 36px;
  border-top: 1px solid ${({ theme }) => theme.color.line};
  text-align: center;
`

const FooterBrand = styled.p`
  color: ${({ theme }) => theme.color.red};
  font-family: ${({ theme }) => theme.font.display};
  font-size: 32px;
`

const FooterText = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
`
