import { Logger, NotificationTypes } from '@medusajs/framework/types'
import { AbstractNotificationProviderService, MedusaError } from '@medusajs/framework/utils'
import { render } from '@react-email/components'
import { generateEmailTemplate } from '../../email-notifications/templates'

type InjectedDependencies = {
  logger: Logger
}

export interface MailgunNotificationServiceOptions {
  api_key: string
  domain: string
  from: string
  /** "eu" for domains created in Mailgun's EU region, anything else is the US API. */
  region?: string
}

/**
 * What a subscriber may put in `data.emailOptions` when it sends by template
 * key. Same shape the Resend provider reads, so the invite and password reset
 * subscribers work with either.
 */
type NotificationEmailOptions = {
  subject?: string
  replyTo?: string
  cc?: string | string[]
  bcc?: string | string[]
  tags?: string | string[]
  headers?: Record<string, string>
}

const REQUEST_TIMEOUT_MS = 15_000

/**
 * Email through the Mailgun HTTP API.
 *
 * It takes both shapes of notification this store sends:
 *  - `content: { subject, html }`, already rendered (the order emails), and
 *  - a `template` key that names a react-email template here (invite, reset),
 *    rendered in this provider like the Resend one does.
 *
 * fetch and FormData come with Node 22, so no Mailgun SDK is needed.
 *
 * Mailgun answers a rejected send with a non-2xx status and a JSON body of
 * `{ message }`. Both are put into the thrown error, because the Notification
 * Module only logs what the provider throws: a bad key, a domain that is not
 * verified yet or a sandbox domain with an unauthorised recipient is then
 * readable in the deploy log instead of a bare status code.
 */
export class MailgunNotificationService extends AbstractNotificationProviderService {
  static identifier = 'MAILGUN_NOTIFICATION_SERVICE'
  protected config_: MailgunNotificationServiceOptions
  protected logger_: Logger
  protected endpoint_: string
  protected authorization_: string

  constructor({ logger }: InjectedDependencies, options: MailgunNotificationServiceOptions) {
    super()
    this.config_ = options
    this.logger_ = logger
    const host = options.region?.toLowerCase() === 'eu' ? 'api.eu.mailgun.net' : 'api.mailgun.net'
    this.endpoint_ = `https://${host}/v3/${encodeURIComponent(options.domain)}/messages`
    this.authorization_ = `Basic ${Buffer.from(`api:${options.api_key}`).toString('base64')}`
  }

  async send(
    notification: NotificationTypes.ProviderSendNotificationDTO
  ): Promise<NotificationTypes.ProviderSendNotificationResultsDTO> {
    if (!notification) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `No notification information provided`)
    }
    if (notification.channel === 'sms') {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `SMS notification not supported`)
    }

    const emailOptions = (notification.data?.emailOptions ?? {}) as NotificationEmailOptions

    let subject: string | undefined
    let html: string | undefined
    let text: string | undefined

    if (notification.content?.html || notification.content?.text) {
      subject = notification.content.subject
      html = notification.content.html
      text = notification.content.text
    } else {
      try {
        const element = generateEmailTemplate(notification.template, notification.data)
        html = await render(element)
        text = await render(element, { plainText: true })
      } catch (error) {
        if (error instanceof MedusaError) {
          throw error
        }
        const detail = error instanceof Error ? error.message : String(error)
        throw new MedusaError(
          MedusaError.Types.UNEXPECTED_STATE,
          `Failed to generate email content for template "${notification.template}": ${detail}`
        )
      }
      subject = emailOptions.subject
    }

    const form = new FormData()
    form.set('from', notification.from?.trim() || this.config_.from)
    form.set('to', notification.to)
    form.set('subject', subject ?? 'You have a new notification')
    if (html) form.set('html', html)
    if (text) form.set('text', text)
    if (emailOptions.replyTo) form.set('h:Reply-To', emailOptions.replyTo)
    for (const address of [emailOptions.cc ?? []].flat()) form.append('cc', address)
    for (const address of [emailOptions.bcc ?? []].flat()) form.append('bcc', address)
    for (const tag of [emailOptions.tags ?? []].flat()) form.append('o:tag', tag)
    for (const [name, value] of Object.entries(emailOptions.headers ?? {})) {
      form.set(`h:${name}`, value)
    }
    for (const attachment of notification.attachments ?? []) {
      // The Notification Module hands attachment content over base64 encoded,
      // the same as it does for SendGrid.
      form.append(
        'attachment',
        new Blob([Buffer.from(attachment.content, 'base64')], {
          type: attachment.content_type ?? 'application/octet-stream',
        }),
        attachment.filename
      )
    }

    let response: Response
    try {
      response = await fetch(this.endpoint_, {
        method: 'POST',
        headers: { Authorization: this.authorization_ },
        body: form,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error)
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Failed to reach Mailgun to send the "${notification.template}" email to ${notification.to}: ${detail}`
      )
    }

    const body = (await response.json().catch(() => null)) as { id?: string; message?: string } | null

    if (!response.ok) {
      // 401 is a wrong key or the wrong region (an EU domain on the US API
      // answers 401 as well); 404 is a domain name Mailgun does not know.
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Mailgun rejected the "${notification.template}" email to ${notification.to}: ${response.status} - ${body?.message ?? response.statusText}`
      )
    }

    this.logger_.log(`Successfully sent "${notification.template}" email to ${notification.to} via Mailgun`)
    return { id: body?.id }
  }
}
