import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { ChristmasScene } from '../components/home/ChristmasScene.tsx'
import { useAuth } from '../hooks/useAuth.ts'

export function HomePage() {
  const { user } = useAuth()

  return (
    <Page>
      <Intro>
        <Title>Christmas Supernova</Title>
        <Lead>Colección de Navidad para el árbol, la mesa y la casa.</Lead>
        <Actions>
          <PrimaryLink to="/catalogo">Ver el catálogo</PrimaryLink>
          {user ? null : (
            <>
              <SecondaryLink to="/registro">Crear cuenta</SecondaryLink>
              <SecondaryLink to="/ingresar">Ingresar</SecondaryLink>
            </>
          )}
        </Actions>
      </Intro>
      <SceneFrame>
        <ChristmasScene />
      </SceneFrame>
      <Benefits>
        <Benefit>
          <BenefitTitle>Para el árbol</BenefitTitle>
          <BenefitText>Luces, esferas y coronas de la temporada.</BenefitText>
        </Benefit>
        <Benefit>
          <BenefitTitle>Para la mesa</BenefitTitle>
          <BenefitText>Piezas para la cena de Nochebuena.</BenefitText>
        </Benefit>
        <Benefit>
          <BenefitTitle>Para la casa</BenefitTitle>
          <BenefitText>Adornos que visten la entrada y el living.</BenefitText>
        </Benefit>
      </Benefits>
    </Page>
  )
}

const Page = styled.section`
  display: flex;
  flex-direction: column;
  gap: 28px;
`

const Intro = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
`

const Title = styled.h1`
  font-size: 36px;
  font-weight: 600;
  letter-spacing: -0.02em;

  @media (max-width: 720px) {
    font-size: 30px;
  }
`

const Lead = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 16px;
`

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`

const PrimaryLink = styled(Link)`
  padding: 12px 18px;
  background: ${({ theme }) => theme.color.red};
  color: ${({ theme }) => theme.color.white};
  font-size: 14px;
  font-weight: 600;

  &:hover {
    background: ${({ theme }) => theme.color.redDark};
  }
`

const SecondaryLink = styled(Link)`
  padding: 12px 18px;
  border: 1px solid ${({ theme }) => theme.color.line};
  color: ${({ theme }) => theme.color.ink};
  font-size: 14px;
  font-weight: 600;

  &:hover {
    border-color: ${({ theme }) => theme.color.red};
    color: ${({ theme }) => theme.color.red};
  }
`

const SceneFrame = styled.div`
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.color.line};
  line-height: 0;

  svg {
    width: 100%;
    height: auto;
    display: block;
  }
`

const Benefits = styled.section`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  padding-top: 8px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`

const Benefit = styled.article`
  text-align: center;
`

const BenefitTitle = styled.h2`
  margin-bottom: 6px;
  font-size: 16px;
  font-weight: 600;
`

const BenefitText = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 14px;
`
