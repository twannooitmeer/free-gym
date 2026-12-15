/**
 * Optional first-party visitor analytics (Umami). Off unless
 * ANALYTICS_WEBSITE_ID is set. Read at runtime on the server, never at build
 * time, so one image serves every deployment. See README, "Visitor analytics".
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const HOSTNAME = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i

export type AnalyticsConfig = { websiteId: string; domain: string | null }

let warned = false
function warnOnce(message: string) {
  if (warned) return
  warned = true
  console.warn(`[analytics] ${message}; the tracker is not loaded.`)
}

/** Test helper: lets a test see the warning again. */
export function resetAnalyticsWarning() {
  warned = false
}

export function getAnalyticsConfig(): AnalyticsConfig | null {
  const websiteId = process.env.ANALYTICS_WEBSITE_ID?.trim()
  if (!websiteId) return null
  if (!UUID.test(websiteId)) {
    warnOnce('ANALYTICS_WEBSITE_ID is not a UUID')
    return null
  }
  const domain = process.env.ANALYTICS_DOMAIN?.trim()
  if (domain && !HOSTNAME.test(domain)) {
    warnOnce('ANALYTICS_DOMAIN is not a hostname')
    return null
  }
  return { websiteId, domain: domain || null }
}
