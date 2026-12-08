import { INotificationModuleService, IUserModuleService } from '@medusajs/framework/types'
import { Modules } from '@medusajs/framework/utils'
import { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { BACKEND_URL, MAILGUN_FROM_EMAIL, RESEND_FROM_EMAIL, SENDGRID_ENABLED, SENDGRID_FROM_EMAIL, SENDGRID_INVITE_USER_TEMPLATE_ID } from '../lib/constants'
import { EmailTemplates } from '../modules/email-notifications/templates'

export default async function userInviteHandler({
    event: { data },
    container,
  }: SubscriberArgs<any>) {

  const notificationModuleService: INotificationModuleService = container.resolve(
    Modules.NOTIFICATION,
  )
  const userModuleService: IUserModuleService = container.resolve(Modules.USER)
  const invite = await userModuleService.retrieveInvite(data.id)

  // SendGrid resolves `template` as a Dynamic Template ID from its own dashboard,
  // while Resend and Mailgun resolve it against the React templates in
  // ../modules/email-notifications. SENDGRID_ENABLED is false once Mailgun is
  // configured, even when the old SendGrid variables are still set.
  if (SENDGRID_ENABLED && !SENDGRID_INVITE_USER_TEMPLATE_ID) {
    console.error('SENDGRID_INVITE_USER_TEMPLATE_ID is not set - skipping invite email')
    return
  }
  const template = SENDGRID_ENABLED ? SENDGRID_INVITE_USER_TEMPLATE_ID! : EmailTemplates.INVITE_USER

  try {
    await notificationModuleService.createNotifications({
      to: invite.email,
      channel: 'email',
      template,
      data: {
        emailOptions: {
          // RESEND_FROM_EMAIL comes from lib/constants, which falls back to
          // RESEND_FROM. Reading process.env directly here missed that
          // fallback, so the reply-to was empty on every deploy configured
          // with RESEND_FROM, which is what the Railway template sets.
          replyTo: process.env.ORDER_REPLY_TO_EMAIL || MAILGUN_FROM_EMAIL || RESEND_FROM_EMAIL || SENDGRID_FROM_EMAIL,
          subject: `You've been invited to ${process.env.STORE_NAME || 'your store'}!`
        },
        inviteLink: `${BACKEND_URL}/app/invite?token=${invite.token}`,
        preview: 'The administration dashboard awaits...'
      }
    })
  } catch (error) {
    console.error(error)
  }
}

export const config: SubscriberConfig = {
  event: ['invite.created', 'invite.resent']
}
