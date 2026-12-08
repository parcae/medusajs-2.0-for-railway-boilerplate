import { loadEnv, Modules, defineConfig } from '@medusajs/utils';
import {
  ADMIN_CORS,
  AUTH_CORS,
  BACKEND_URL,
  COOKIE_SECRET,
  DATABASE_URL,
  JWT_SECRET,
  MAILGUN_API_KEY,
  MAILGUN_DOMAIN,
  MAILGUN_ENABLED,
  MAILGUN_FROM_EMAIL,
  MAILGUN_REGION,
  REDIS_URL,
  RESEND_API_KEY,
  RESEND_FROM_EMAIL,
  SENDGRID_API_KEY,
  SENDGRID_ENABLED,
  SENDGRID_FROM_EMAIL,
  SHOULD_DISABLE_ADMIN,
  STORE_CORS,
  STRIPE_API_KEY,
  STRIPE_WEBHOOK_SECRET,
  WORKER_MODE,
  S3_FILE_URL,
  S3_ACCESS_KEY_ID,
  S3_SECRET_ACCESS_KEY,
  S3_REGION,
  S3_BUCKET,
  S3_ENDPOINT,
  S3_FORCE_PATH_STYLE,
  S3_ACL,
  MEILISEARCH_HOST,
  MEILISEARCH_ADMIN_KEY
} from 'lib/constants';

loadEnv(process.env.NODE_ENV, process.cwd());

const S3_REQUIRED_VARS = { S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_BUCKET, S3_FILE_URL };
const S3_ENABLED = Object.values(S3_REQUIRED_VARS).every(Boolean);
if (!S3_ENABLED && (S3_ENDPOINT || Object.values(S3_REQUIRED_VARS).some(Boolean))) {
  const missing = Object.entries(S3_REQUIRED_VARS).filter(([, value]) => !value).map(([name]) => name);
  console.warn(`S3 file storage is only partially configured - missing: ${missing.join(', ')}. Falling back to local file storage, which is ephemeral on Railway!`);
}

const STRIPE_ENABLED = Boolean(STRIPE_API_KEY && STRIPE_WEBHOOK_SECRET);
// The Mollie plugin keeps its settings in the Integration Module, which encrypts
// them with a key derived from this variable. Without it Mollie stays off.
const MOLLIE_ENABLED = Boolean(process.env.INTEGRATION_ENCRYPTION_KEY);
const MOLLIE_INTEGRATION_ID = 'mollie-1';
const MEILISEARCH_ENABLED = Boolean(MEILISEARCH_HOST && MEILISEARCH_ADMIN_KEY);

const medusaConfig = {
  projectConfig: {
    databaseUrl: DATABASE_URL,
    databaseLogging: false,
    redisUrl: REDIS_URL,
    workerMode: WORKER_MODE,
    http: {
      adminCors: ADMIN_CORS,
      authCors: AUTH_CORS,
      storeCors: STORE_CORS,
      jwtSecret: JWT_SECRET,
      cookieSecret: COOKIE_SECRET
    },
    build: {
      rollupOptions: {
        external: ["@medusajs/dashboard", "@medusajs/admin-shared"]
      }
    }
  },
  admin: {
    backendUrl: BACKEND_URL,
    disable: SHOULD_DISABLE_ADMIN,
  },
  featureFlags: {
    translation: true,
  },
  modules: [
    // Tables for the store MCP server (src/store-mcp). Always registered, so
    // turning the server off with STORE_MCP_ENABLED=false keeps its grants.
    {
      resolve: './src/modules/store-mcp',
    },
    {
      resolve: '@medusajs/translation',
    },
    {
      key: Modules.FILE,
      resolve: '@medusajs/file',
      options: {
        providers: [
          ...(S3_ENABLED ? [{
            resolve: '@medusajs/file-s3',
            id: 's3',
            options: {
              file_url: S3_FILE_URL,
              access_key_id: S3_ACCESS_KEY_ID,
              secret_access_key: S3_SECRET_ACCESS_KEY,
              region: S3_REGION,
              bucket: S3_BUCKET,
              endpoint: S3_ENDPOINT,
              // false omits ACL headers - required by providers without ACL support
              // (Railway buckets, Cloudflare R2, new AWS buckets); public read access
              // is expected to come from a bucket policy in that case.
              acl: S3_ACL,
              download_file_duration: 24 * 60 * 60,
              additional_client_config: {
                forcePathStyle: S3_FORCE_PATH_STYLE
              }
            }
          }] : [{
            resolve: '@medusajs/file-local',
            id: 'local',
            options: {
              upload_dir: 'static',
              backend_url: `${BACKEND_URL}/static`
            }
          }])
        ]
      }
    },
    ...(REDIS_URL ? [{
      key: Modules.EVENT_BUS,
      resolve: '@medusajs/event-bus-redis',
      options: {
        redisUrl: REDIS_URL
      }
    },
    {
      key: Modules.WORKFLOW_ENGINE,
      resolve: '@medusajs/workflow-engine-redis',
      options: {
        redis: {
          redisUrl: REDIS_URL,
        }
      }
    }] : []),
    ...(MAILGUN_ENABLED || SENDGRID_API_KEY && SENDGRID_FROM_EMAIL || RESEND_API_KEY && RESEND_FROM_EMAIL ? [{
      key: Modules.NOTIFICATION,
      resolve: '@medusajs/notification',
      options: {
        providers: [
          // One provider per channel. Mailgun, when configured, replaces the
          // other two instead of joining them.
          ...(MAILGUN_ENABLED ? [{
            resolve: './src/modules/mailgun-notification',
            id: 'mailgun',
            options: {
              channels: ['email'],
              api_key: MAILGUN_API_KEY,
              domain: MAILGUN_DOMAIN,
              from: MAILGUN_FROM_EMAIL,
              region: MAILGUN_REGION,
            },
          }] : []),
          ...(SENDGRID_ENABLED ? [{
            resolve: '@medusajs/notification-sendgrid',
            id: 'sendgrid',
            options: {
              channels: ['email'],
              api_key: SENDGRID_API_KEY,
              from: SENDGRID_FROM_EMAIL,
            }
          }] : []), 
          ...(RESEND_API_KEY && RESEND_FROM_EMAIL && !MAILGUN_ENABLED ? [{
            resolve: './src/modules/email-notifications',
            id: 'resend',
            options: {
              channels: ['email'],
              api_key: RESEND_API_KEY,
              from: RESEND_FROM_EMAIL,
            },
          }] : []),
        ]
      }
    }] : []),
    // One payment module holds every provider that is configured. Stripe needs
    // its keys; Mollie needs INTEGRATION_ENCRYPTION_KEY, and its API key is
    // entered in the admin (Settings > Integrations > Mollie), stored encrypted.
    ...(STRIPE_ENABLED || MOLLIE_ENABLED ? [{
      key: Modules.PAYMENT,
      resolve: '@medusajs/payment',
      options: {
        providers: [
          ...(STRIPE_ENABLED ? [{
            resolve: '@medusajs/payment-stripe',
            id: 'stripe',
            options: {
              apiKey: STRIPE_API_KEY,
              webhookSecret: STRIPE_WEBHOOK_SECRET,
            },
          }] : []),
          // Registered as pp_mollie_mollie, webhook at /hooks/payment/mollie_mollie.
          // Our subclass of the plugin's provider, so the checkout can open the
          // method the buyer picked (src/modules/mollie-payment).
          ...(MOLLIE_ENABLED ? [{
            resolve: './src/modules/mollie-payment',
            id: 'mollie',
            options: { id: MOLLIE_INTEGRATION_ID },
          }] : []),
        ],
      },
    }] : []),
    // Medusa 2.19 introduced its own Search Module, and it owns the indexing:
    // it creates and migrates the indexes, seeds them, and keeps them current
    // from catalog events. The Meilisearch plugin is only the engine behind it.
    // Nothing here declares what an index holds - that lives in src/search.
    // Without MeiliSearch, Medusa still loads the Search Module, on its own
    // Postgres provider, with the same declarations.
    ...(MEILISEARCH_ENABLED ? [{
      key: Modules.SEARCH,
      resolve: '@medusajs/medusa/search',
      options: {
        providers: [
          {
            resolve: '@rokmohar/medusa-plugin-meilisearch/providers/meilisearch',
            id: 'meilisearch',
            options: {
              config: {
                host: MEILISEARCH_HOST,
                apiKey: MEILISEARCH_ADMIN_KEY
              }
            }
          }
        ]
      }
    }] : [])
  ],
  plugins: [
    // Registered for its API routes and admin settings page only. The search
    // configuration itself belongs to the Search Module above.
    ...(MEILISEARCH_ENABLED ? [{
      resolve: '@rokmohar/medusa-plugin-meilisearch',
      options: {}
    }] : []),
    ...(MOLLIE_ENABLED ? [
      {
        resolve: '@gorgo/medusa-integration',
        options: {
          encryptionKey: process.env.INTEGRATION_ENCRYPTION_KEY,
          providers: [
            {
              resolve: '@gorgo/medusa-payment-mollie/providers/integration-mollie',
              id: MOLLIE_INTEGRATION_ID,
              options: {},
            },
          ],
        },
      },
      {
        resolve: '@gorgo/medusa-payment-mollie',
        options: {},
      },
    ] : []),
    // Klaviyo plugin (@eancarr/klaviyo-medusa) intentionally disabled.
  ]
};

export default defineConfig(medusaConfig);