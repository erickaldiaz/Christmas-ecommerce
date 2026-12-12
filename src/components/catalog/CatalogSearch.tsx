import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import styled from 'styled-components'

export function CatalogSearch() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const urlQuery = params.get('q') ?? ''
  const [query, setQuery] = useState(urlQuery)
  const [syncedQuery, setSyncedQuery] = useState(urlQuery)

  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery)
    setQuery(urlQuery)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const next = new URLSearchParams()
    const category = params.get('categoria')
    const term = query.trim()

    if (category) {
      next.set('categoria', category)
    }

    if (term) {
      next.set('q', term)
    }

    const search = next.toString()
    navigate(search ? `/catalogo?${search}` : '/catalogo')
  }

  return (
    <Form role="search" onSubmit={handleSubmit}>
      <Input
        type="search"
        name="q"
        value={query}
        placeholder="Buscá en el catálogo"
        aria-label="Buscar en el catálogo"
        onChange={(event) => setQuery(event.target.value)}
      />
      <Button type="submit">Buscar</Button>
    </Form>
  )
}

const Form = styled.form`
  display: flex;
  align-items: center;
  gap: 8px;
  width: min(280px, 100%);
`

const Input = styled.input`
  width: 100%;
  padding: 8px 0;
  border: 0;
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
  background: transparent;
  color: ${({ theme }) => theme.color.ink};
  font-size: 14px;

  &:focus {
    outline: none;
    border-bottom-color: ${({ theme }) => theme.color.red};
  }
`

const Button = styled.button`
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.color.muted};
  font-size: 13px;
  font-weight: 600;

  &:hover {
    color: ${({ theme }) => theme.color.red};
  }
`
