import { getAnalyticsConfig } from '@/lib/analytics'

/**
 * The first-party Umami tracker, served by the site's own origin
 * (/stats.js, posting to /api/stats; the reverse proxy forwards both).
 * Rendered in the public layout only, never the Payload admin.
 */
export function AnalyticsScript() {
  const config = getAnalyticsConfig()
  if (!config) return null
  return (
    <script
      defer
      src="/stats.js"
      data-website-id={config.websiteId}
      {...(config.domain ? { 'data-domains': config.domain } : {})}
    />
  )
}
