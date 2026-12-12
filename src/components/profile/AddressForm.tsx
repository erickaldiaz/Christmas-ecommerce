import type { FormEvent } from 'react'
import styled from 'styled-components'
import type { ShippingAddress } from '../../services/orders.ts'

type AddressFormProps = {
  value: ShippingAddress
  pending: boolean
  submitLabel: string
  onChange: (address: ShippingAddress) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function AddressForm({ value, pending, submitLabel, onChange, onSubmit }: AddressFormProps) {
  function setField(field: keyof ShippingAddress, next: string) {
    onChange({ ...value, [field]: next })
  }

  return (
    <Form onSubmit={onSubmit}>
      <Field>
        <Label htmlFor="address-street">Calle y número</Label>
        <Input
          id="address-street"
          name="street"
          value={value.street}
          onChange={(event) => setField('street', event.target.value)}
          autoComplete="street-address"
          required
        />
      </Field>
      <Field>
        <Label htmlFor="address-city">Ciudad</Label>
        <Input
          id="address-city"
          name="city"
          value={value.city}
          onChange={(event) => setField('city', event.target.value)}
          autoComplete="address-level2"
          required
        />
      </Field>
      <Field>
        <Label htmlFor="address-province">Provincia</Label>
        <Input
          id="address-province"
          name="province"
          value={value.province}
          onChange={(event) => setField('province', event.target.value)}
          autoComplete="address-level1"
          required
        />
      </Field>
      <Field>
        <Label htmlFor="address-postal">Código postal</Label>
        <Input
          id="address-postal"
          name="postalCode"
          value={value.postalCode}
          onChange={(event) => setField('postalCode', event.target.value)}
          autoComplete="postal-code"
          required
        />
      </Field>
      <Submit type="submit" disabled={pending}>
        {pending ? 'Guardando…' : submitLabel}
      </Submit>
    </Form>
  )
}

export function AddressSummary({ address }: { address: ShippingAddress }) {
  return (
    <Summary>
      <Line>{address.street}</Line>
      <Line>
        {address.city}, {address.province}
      </Line>
      <Line>{address.postalCode}</Line>
    </Summary>
  )
}

const Form = styled.form`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  width: min(420px, 100%);
`

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
`

const Label = styled.label`
  color: ${({ theme }) => theme.color.muted};
  font-size: 13px;
  font-weight: 600;
`

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.paper};
  color: ${({ theme }) => theme.color.ink};
`

const Submit = styled.button`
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

const Summary = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const Line = styled.p`
  font-size: 16px;
`
