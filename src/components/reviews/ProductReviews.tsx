import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '../../hooks/useAuth.ts'
import { ApiError } from '../../services/api.ts'
import { listReviews, publishReview } from '../../services/reviews.ts'
import type { ProductReview } from '../../services/reviews.ts'

const TEXT_MAX = 500

export function ProductReviews({ productId }: { productId: string }) {
  const { user, ready } = useAuth()
  const [reviews, setReviews] = useState<ProductReview[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [loadError, setLoadError] = useState('')
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setStatus('loading')
    setLoadError('')

    listReviews(productId)
      .then((nextReviews) => {
        if (!active) {
          return
        }

        setReviews(nextReviews)
        setStatus('ready')
      })
      .catch((caught: unknown) => {
        if (!active) {
          return
        }

        setStatus('error')
        setLoadError(caught instanceof ApiError ? caught.message : 'No pudimos cargar las reseñas.')
      })

    return () => {
      active = false
    }
  }, [productId])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError('')

    try {
      const review = await publishReview(productId, text)
      setReviews((current) => [review, ...current.filter((item) => item.id !== review.id)])
      setText('')
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No pudimos publicar la reseña.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Section>
      <Title>Reseñas</Title>
      {status === 'loading' ? <Note>Cargando reseñas…</Note> : null}
      {status === 'error' ? <Error role="alert">{loadError}</Error> : null}
      {status === 'ready' && reviews.length === 0 ? <Note>Todavía no hay reseñas.</Note> : null}
      {reviews.length > 0 ? (
        <List>
          {reviews.map((review) => (
            <Item key={review.id}>
              <When>{formatWhen(review.createdAt)}</When>
              <Body>{review.text}</Body>
            </Item>
          ))}
        </List>
      ) : null}
      {ready && !user ? (
        <LoginLink to="/ingresar" state={{ from: `/producto/${productId}` }}>
          Ingresá para publicar una reseña
        </LoginLink>
      ) : null}
      {ready && user ? (
        <Form onSubmit={handleSubmit}>
          <Label htmlFor="review-text">Tu reseña</Label>
          <Field
            id="review-text"
            value={text}
            maxLength={TEXT_MAX}
            onChange={(event) => setText(event.target.value)}
            required
          />
          <Submit type="submit" disabled={pending || text.trim().length === 0}>
            {pending ? 'Publicando…' : 'Publicar reseña'}
          </Submit>
          {error ? <Error role="alert">{error}</Error> : null}
        </Form>
      ) : null}
    </Section>
  )
}

function formatWhen(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' })
}

const Section = styled.section`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  padding-top: 8px;
  border-top: 1px solid ${({ theme }) => theme.color.line};
`

const Title = styled.h2`
  font-size: 22px;
  font-weight: 600;
`

const Note = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 15px;
`

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
`

const Item = styled.li`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
`

const When = styled.p`
  color: ${({ theme }) => theme.color.muted};
  font-size: 13px;
`

const Body = styled.p`
  font-size: 15px;
  white-space: pre-wrap;
`

const LoginLink = styled(Link)`
  color: ${({ theme }) => theme.color.red};
  font-size: 14px;
  font-weight: 600;
`

const Form = styled.form`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  width: min(100%, 520px);
`

const Label = styled.label`
  font-size: 13px;
  font-weight: 600;
`

const Field = styled.textarea`
  width: 100%;
  min-height: 96px;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
  color: ${({ theme }) => theme.color.ink};
  resize: vertical;
`

const Submit = styled.button`
  padding: 12px 16px;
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

const Error = styled.p`
  color: ${({ theme }) => theme.color.danger};
  font-size: 14px;
`
