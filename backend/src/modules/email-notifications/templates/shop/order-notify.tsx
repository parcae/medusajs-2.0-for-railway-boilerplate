import { Button, Hr, Section, Text } from '@react-email/components'
import * as React from 'react'
import { AddressBlock, BRAND, Layout, OrderLines, ShopOrder, money } from './shared'

/** The heads up the shop gets for every new order, with a link to the admin. */
export const OrderNotifyEmail = ({
  order,
  adminUrl,
  storefrontUrl,
}: {
  order: ShopOrder
  adminUrl: string
  storefrontUrl: string
}) => {
  const a = order.shipping_address
  const pieces = order.items.reduce((sum, i) => sum + Number(i.quantity), 0)
  return (
    <Layout
      preview={`Nieuwe bestelling #${order.display_id}: ${money(order.total, order.currency_code)}`}
      logoUrl={`${storefrontUrl}/logo-bamboo-first.png`}
    >
      <Text style={{ fontSize: '20px', fontWeight: 700, color: BRAND.dark, margin: '0 0 4px' }}>
        Nieuwe bestelling #{order.display_id}
      </Text>
      <Text style={{ fontSize: '15px', color: BRAND.dark, margin: '0 0 4px' }}>
        {money(order.total, order.currency_code)} · {pieces} {pieces === 1 ? 'shirt' : 'shirts'}
        {pieces <= 2 ? ' · past door de brievenbus' : ''}
      </Text>
      <Text style={{ fontSize: '14px', color: BRAND.muted, margin: 0 }}>
        {[a?.first_name, a?.last_name].filter(Boolean).join(' ')} · {order.email}
        {a?.phone ? ` · ${a.phone}` : ''}
      </Text>

      <Hr style={{ borderColor: BRAND.line, margin: '20px 0 8px' }} />
      <OrderLines order={order} />
      <Hr style={{ borderColor: BRAND.line, margin: '20px 0' }} />

      {a ? (
        <Section>
          <Text style={{ fontSize: '14px', fontWeight: 700, color: BRAND.dark, margin: '0 0 6px' }}>
            Verzenden naar
          </Text>
          <AddressBlock address={a} />
        </Section>
      ) : null}

      <Section style={{ textAlign: 'center', marginTop: '28px' }}>
        <Button
          href={adminUrl}
          style={{ background: BRAND.green, color: '#ffffff', borderRadius: '10px', padding: '14px 24px', fontSize: '15px', fontWeight: 600 }}
        >
          Open in de admin
        </Button>
      </Section>
    </Layout>
  )
}
