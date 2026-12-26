// Error reporting loads after the app starts and sends no personal data (SDK default). The DSN is a public client key.
const DSN =
  'https://1e3b7e1808e9926eb135f48191ae468e@o4509096111112192.ingest.us.sentry.io/4512667943829504'

export function initSentry(): void {
  if (['localhost', '127.0.0.1'].includes(window.location.hostname)) return
  void import('@sentry/browser').then((Sentry) => {
    Sentry.init({ dsn: DSN, tracesSampleRate: 0 })
  })
}
