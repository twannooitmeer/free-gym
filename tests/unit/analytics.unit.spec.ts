import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AnalyticsScript } from '@/components/AnalyticsScript'
import { getAnalyticsConfig, resetAnalyticsWarning } from '@/lib/analytics'
import { track } from '@/lib/track'

const ID = '123e4567-e89b-42d3-a456-426614174000'
const html = () => renderToStaticMarkup(AnalyticsScript())

describe('analytics tag', () => {
  beforeEach(() => resetAnalyticsWarning())
  afterEach(() => {
    delete process.env.ANALYTICS_WEBSITE_ID
    delete process.env.ANALYTICS_DOMAIN
    vi.restoreAllMocks()
  })

  it('renders the first-party tag once when the id is set', () => {
    process.env.ANALYTICS_WEBSITE_ID = ID
    process.env.ANALYTICS_DOMAIN = 'book.example.com'
    const out = html()
    expect(out).toBe(
      `<script defer="" src="/stats.js" data-website-id="${ID}" data-domains="book.example.com"></script>`,
    )
    expect(out.match(/<script/g)).toHaveLength(1)
  })

  it('renders nothing when unset', () => {
    expect(html()).toBe('')
    expect(getAnalyticsConfig()).toBeNull()
  })

  it('renders nothing for invalid values and warns once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    process.env.ANALYTICS_WEBSITE_ID = 'not-a-uuid'
    expect(html()).toBe('')
    expect(html()).toBe('')
    process.env.ANALYTICS_WEBSITE_ID = ID
    process.env.ANALYTICS_DOMAIN = 'bad host/<x>'
    expect(html()).toBe('')
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('is rendered by the public layout and never by the Payload admin', () => {
    const src = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8')
    expect(src('src/app/(frontend)/[locale]/layout.tsx')).toContain('<AnalyticsScript />')
    const dir = path.join(process.cwd(), 'src/app/(payload)')
    const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) =>
      /\.(tsx|ts)$/.test(f),
    )
    for (const f of files) expect(readFileSync(path.join(dir, f), 'utf8')).not.toMatch(/analytics/i)
  })

  it('has footer text in both languages', () => {
    for (const l of ['en', 'nl']) {
      const m = JSON.parse(readFileSync(path.join(process.cwd(), `messages/${l}.json`), 'utf8'))
      expect(m.footer.analytics).toMatch(/Umami/)
    }
  })
})

describe('track helper', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('calls umami when present', () => {
    const fn = vi.fn()
    vi.stubGlobal('window', { umami: { track: fn } })
    track('signup', { locale: 'en' })
    expect(fn).toHaveBeenCalledWith('signup', { locale: 'en' })
  })

  it('never throws, with no tracker or a throwing one', () => {
    vi.stubGlobal('window', {})
    expect(() => track('signup')).not.toThrow()
    vi.stubGlobal('window', { umami: { track: () => { throw new Error('x') } } })
    expect(() => track('signup')).not.toThrow()
  })
})
