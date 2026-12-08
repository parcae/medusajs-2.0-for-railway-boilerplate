import { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'

/**
 * Order numbers that start with the year: 2026001001, 2026001002, ... and
 * from the first of January 2027001001. Medusa numbers orders 1, 2, 3 from a
 * Postgres sequence behind order.display_id, and that number is what the
 * admin, the confirmation page, the emails and Mollie show. So rather than
 * keep a second number in metadata, this moves the sequence itself: whenever
 * it is below the current year's first number, it jumps there.
 *
 * The year is followed by six digits starting at 001001, so a year has room
 * for 998,999 orders. display_id is a 32 bit integer, which holds these
 * numbers up to the year 2146.
 *
 * Only ever forwards: should a year ever run into the next year's range, the
 * next year continues from there instead of restarting, so no number is ever
 * handed out twice.
 *
 * Every 15 minutes, so a new deploy and a new year take effect quickly; when
 * there is nothing to do it is a single read.
 */

const TIME_ZONE = 'Europe/Amsterdam'

const currentYear = () =>
  Number(
    new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: TIME_ZONE }).format(
      new Date()
    )
  )

export default async function orderNumberYear(container: MedusaContainer) {
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  // <year>001001: 2026 gives 2026001001.
  const first = currentYear() * 1_000_000 + 1001

  const { rows } = await pg.raw(
    `SELECT pg_get_serial_sequence('"order"', 'display_id') AS seq`
  )
  const seq: string | undefined = rows?.[0]?.seq
  if (!seq) {
    logger.warn('order-number-year: no sequence behind order.display_id')
    return
  }

  // The next number the sequence would hand out.
  const state = await pg.raw(`SELECT last_value, is_called FROM ${seq}`)
  const { last_value, is_called } = state.rows[0]
  const next = Number(last_value) + (is_called ? 1 : 0)
  if (next >= first) return

  // is_called false: the next nextval() returns exactly `first`.
  await pg.raw(`SELECT setval(?::regclass, ?, false)`, [seq, first])
  logger.info(`Order numbers now start at ${first}`)
}

export const config = {
  name: 'order-number-year',
  schedule: '*/15 * * * *',
}
