import { getTranslations } from 'next-intl/server'

import { getAnalyticsConfig } from '@/lib/analytics'

/** Footer sentence, shown only when analytics is on. */
export async function AnalyticsNote() {
  if (!getAnalyticsConfig()) return null
  const t = await getTranslations('footer')
  return <p className="w-full text-xs">{t('analytics')}</p>
}
