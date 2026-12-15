/** Enum-only events for the optional analytics. Never pass typed or personal data. */
type UmamiWindow = { umami?: { track: (name: string, data?: Record<string, string>) => void } }

export const track = (name: string, data?: Record<string, string>) => {
  try {
    ;(window as unknown as UmamiWindow).umami?.track(name, data)
  } catch {}
}
