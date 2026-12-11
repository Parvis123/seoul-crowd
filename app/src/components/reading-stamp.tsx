import { STALE_MINUTES, minutesSince } from '@shared/reading-age'

import { useLanguage } from '@/lib/use-language'
import { useNow } from '@/lib/use-now'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { Words } from './words'

/**
 * When the city took a reading, and how long ago: "Reading from 11:20 Seoul time, 46 minutes ago".
 * It does not say "live". Past an hour it is "Last reading", with its age in hours and then days.
 */
export function ReadingStamp({ readAt, clock, centred = false }: { readAt: Date | null; clock: string | null; centred?: boolean }) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const now = useNow()
  // A file with no readings has no time to give.
  if (!readAt || !clock) return null
  const minutes = minutesSince(readAt, now)
  return (
    <Words style={[TYPE.note(lang), { color: colors.mutedForeground, fontVariant: ['tabular-nums'], textAlign: centred ? 'center' : 'left' }]}>
      {minutes < STALE_MINUTES ? s.readingFresh(clock, minutes) : s.readingStale(clock, Math.round(minutes / 60))}
    </Words>
  )
}
