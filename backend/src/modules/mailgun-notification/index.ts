import { ModuleProviderExports } from '@medusajs/framework/types'
import { MailgunNotificationService } from './services/mailgun'

// Its own module, not a second service in email-notifications: Medusa builds
// every service a provider exports with the same options, and the Resend one
// would then be built without an API key.
const providerExport: ModuleProviderExports = {
  services: [MailgunNotificationService],
}

export default providerExport
