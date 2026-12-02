import { Button, Hr, Section, Text } from '@react-email/components'
import * as React from 'react'
import { AddressBlock, BRAND, Layout, OrderLines, ShopOrder } from './shared'

/** The confirmation the customer receives, in Dutch and in the shop's colours. */
export const OrderConfirmationEmail = ({
  order,
  storefrontUrl,
  contactEmail,
}: {
  order: ShopOrder
  storefrontUrl: string
  contactEmail: string
}) => {
  const name = order.shipping_address?.first_name
  return (
    <Layout
      preview={`We hebben je bestelling #${order.display_id} ontvangen`}
      logoUrl={`${storefrontUrl}/logo-bamboo-first.png`}
      footer={
        <Text style={{ fontSize: '12px', lineHeight: '18px', color: BRAND.muted, textAlign: 'center', margin: '20px 0 0' }}>
          Bamboo First · KvK 55861520 · Btw NL851888082B01
          <br />
          Vragen? Beantwoord deze e-mail of mail naar {contactEmail}.
        </Text>
      }
    >
      <Text style={{ fontSize: '22px', fontWeight: 700, color: BRAND.dark, margin: '0 0 12px' }}>
        Bedankt voor je bestelling{name ? `, ${name}` : ''}!
      </Text>
      <Text style={{ fontSize: '15px', lineHeight: '24px', color: BRAND.dark, margin: '0 0 8px' }}>
        We hebben je bestelling <strong>#{order.display_id}</strong> en je betaling goed ontvangen. We pakken
        je shirts zo snel mogelijk in en sturen je een track &amp; trace zodra ze onderweg zijn.
      </Text>

      <Hr style={{ borderColor: BRAND.line, margin: '24px 0 8px' }} />
      <OrderLines order={order} />
      <Hr style={{ borderColor: BRAND.line, margin: '20px 0' }} />

      {order.shipping_address ? (
        <Section>
          <Text style={{ fontSize: '14px', fontWeight: 700, color: BRAND.dark, margin: '0 0 6px' }}>
            Bezorgadres
          </Text>
          <AddressBlock address={order.shipping_address} />
        </Section>
      ) : null}

      <Section style={{ background: BRAND.cream, borderRadius: '12px', padding: '16px 18px', marginTop: '24px' }}>
        <Text style={{ fontSize: '14px', fontWeight: 700, color: BRAND.dark, margin: '0 0 4px' }}>
          Tip voor de eerste was
        </Text>
        <Text style={{ fontSize: '14px', lineHeight: '22px', color: BRAND.dark, margin: 0 }}>
          Was je shirt binnenstebuiten op maximaal 40 °C. Zo blijft de bamboevezel het langst zacht.
        </Text>
      </Section>

      <Section style={{ textAlign: 'center', marginTop: '28px' }}>
        <Button
          href={storefrontUrl}
          style={{ background: BRAND.green, color: '#ffffff', borderRadius: '10px', padding: '14px 24px', fontSize: '15px', fontWeight: 600 }}
        >
          Naar de webshop
        </Button>
      </Section>
    </Layout>
  )
}
