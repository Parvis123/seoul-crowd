import { useNow } from '@/hooks/use-now'
import { useLanguage } from '@/lib/i18n'
import { STALE_MINUTES, minutesSince } from '@shared/reading-age'

/**
 * When the city took a reading, and how long ago: "Reading from 11:20 Seoul time, 46 minutes ago".
 * It does not say "live". A reading is about half an hour old by the time it reaches the site.
 * Past an hour it is "Last reading", with its age in hours and then days.
 */
export function ReadingStamp({ readAt, clock, centred = false }: { readAt: Date | null; clock: string | null; centred?: boolean }) {
  const { s } = useLanguage()
  const now = useNow()
  // A file with no readings has no time to give.
  if (!readAt || !clock) return null
  const minutes = minutesSince(readAt, now)

  return (
    <p className={`text-[15px] leading-[22px] break-keep text-muted-foreground tabular-nums ${centred ? 'text-center' : ''}`}>
      {minutes < STALE_MINUTES ? s.readingFresh(clock, minutes) : s.readingStale(clock, Math.round(minutes / 60))}
    </p>
  )
}
