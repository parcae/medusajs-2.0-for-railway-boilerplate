import { Body, Container, Head, Html, Img, Preview, Section, Text } from '@react-email/components'
import * as React from 'react'

/**
 * The order shape the shop emails read, as src/subscribers/order-placed.ts
 * fetches it through Query (so the totals are calculated, not stored).
 */
export type ShopOrder = {
  id: string
  display_id: number | string
  email: string
  currency_code: string
  created_at: string | Date
  total: number
  item_total: number
  shipping_total: number
  tax_total: number
  discount_total: number
  items: {
    id: string
    product_title?: string | null
    variant_title?: string | null
    thumbnail?: string | null
    quantity: number
    total: number
  }[]
  shipping_address?: {
    first_name?: string | null
    last_name?: string | null
    address_1?: string | null
    postal_code?: string | null
    city?: string | null
    country_code?: string | null
    phone?: string | null
  } | null
  shipping_methods?: { name?: string | null }[]
}

export const BRAND = {
  green: '#466C1C',
  dark: '#1F2A1A',
  cream: '#F7F8F4',
  line: '#E3E9D8',
  muted: '#5B6B4E',
}

export const money = (amount: unknown, currency: string) => {
  const value = Number(amount)
  try {
    return new Intl.NumberFormat('nl-NL', { style: 'currency', currency: currency.toUpperCase() }).format(
      Number.isFinite(value) ? value : 0
    )
  } catch {
    return `${Number.isFinite(value) ? value.toFixed(2) : amount} ${currency.toUpperCase()}`
  }
}

const countryName = (code?: string | null) => {
  if (!code) return ''
  try {
    return new Intl.DisplayNames(['nl'], { type: 'region' }).of(code.toUpperCase()) ?? code.toUpperCase()
  } catch {
    return code.toUpperCase()
  }
}

export const AddressBlock = ({ address }: { address: NonNullable<ShopOrder['shipping_address']> }) => (
  <Text style={{ margin: 0, fontSize: '14px', lineHeight: '22px', color: BRAND.dark }}>
    {[address.first_name, address.last_name].filter(Boolean).join(' ')}
    <br />
    {address.address_1}
    <br />
    {[address.postal_code, address.city].filter(Boolean).join(' ')}
    <br />
    {countryName(address.country_code)}
  </Text>
)

/** Items and totals, the same in the customer's and the shop's email. */
export const OrderLines = ({ order }: { order: ShopOrder }) => {
  const c = order.currency_code
  const row = (label: string, value: string, strong = false) => (
    <tr>
      <td style={{ padding: '4px 0', fontSize: strong ? '16px' : '14px', fontWeight: strong ? 700 : 400, color: BRAND.dark }}>
        {label}
      </td>
      <td style={{ padding: '4px 0', textAlign: 'right', fontSize: strong ? '16px' : '14px', fontWeight: strong ? 700 : 400, color: BRAND.dark }}>
        {value}
      </td>
    </tr>
  )
  return (
    <>
      <table width="100%" cellPadding={0} cellSpacing={0} style={{ borderCollapse: 'collapse' }}>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id} style={{ borderBottom: `1px solid ${BRAND.line}` }}>
              <td style={{ padding: '12px 12px 12px 0', width: '64px', verticalAlign: 'top' }}>
                {item.thumbnail ? (
                  <Img src={item.thumbnail} width="56" height="70" alt="" style={{ borderRadius: '8px', objectFit: 'cover', background: BRAND.cream }} />
                ) : null}
              </td>
              <td style={{ padding: '12px 0', verticalAlign: 'top', fontSize: '14px', color: BRAND.dark }}>
                <strong>{item.product_title}</strong>
                <br />
                <span style={{ color: BRAND.muted }}>
                  Maat {item.variant_title} · {Number(item.quantity)} stuk{Number(item.quantity) === 1 ? '' : 's'}
                </span>
              </td>
              <td style={{ padding: '12px 0', textAlign: 'right', verticalAlign: 'top', fontSize: '14px', color: BRAND.dark, whiteSpace: 'nowrap' }}>
                {money(item.total, c)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <table width="100%" cellPadding={0} cellSpacing={0} style={{ marginTop: '12px' }}>
        <tbody>
          {row('Subtotaal', money(order.item_total, c))}
          {Number(order.discount_total) > 0 ? row('Korting', `- ${money(order.discount_total, c)}`) : null}
          {row(
            `Verzending${order.shipping_methods?.[0]?.name ? ` (${order.shipping_methods[0].name})` : ''}`,
            money(order.shipping_total, c)
          )}
          {row('Totaal', money(order.total, c), true)}
          <tr>
            <td colSpan={2} style={{ fontSize: '12px', color: BRAND.muted, textAlign: 'right' }}>
              inclusief {money(order.tax_total, c)} btw
            </td>
          </tr>
        </tbody>
      </table>
    </>
  )
}

export const Layout = ({
  preview,
  logoUrl,
  children,
  footer,
}: {
  preview: string
  logoUrl: string
  children: React.ReactNode
  footer?: React.ReactNode
}) => (
  <Html lang="nl">
    <Head />
    <Preview>{preview}</Preview>
    <Body style={{ margin: 0, padding: '24px 12px', background: BRAND.cream, fontFamily: 'Inter, Helvetica, Arial, sans-serif' }}>
      <Container style={{ maxWidth: '560px', margin: '0 auto' }}>
        <Section style={{ textAlign: 'center', padding: '8px 0 20px' }}>
          <Img src={logoUrl} alt="Bamboo First" height="48" style={{ margin: '0 auto', height: '48px', width: 'auto' }} />
        </Section>
        <Section style={{ background: '#ffffff', borderRadius: '16px', padding: '32px 28px', border: `1px solid ${BRAND.line}` }}>
          {children}
        </Section>
        {footer}
      </Container>
    </Body>
  </Html>
)
