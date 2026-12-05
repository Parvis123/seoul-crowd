import { useNow } from '@/hooks/use-now'
import { useLanguage } from '@/lib/i18n'
import type { PlaceDirectory } from '@/model/place'

/** After this long without a new reading, the line gives the gap in hours. */
const STALE_MINUTES = 60

/**
 * When the city took the readings, and how long ago: "11:20 in Seoul, updated 46 min ago".
 * It does not say "live". A reading is about half an hour old by the time it reaches the site.
 */
export function ReadingStamp({ places }: { places: PlaceDirectory }) {
  const { s } = useLanguage()
  const now = useNow()
  const readAt = places.readAt
  // A file with no readings has no time to give.
  if (!readAt) return null
  const minutes = Math.max(0, Math.floor((now - readAt.getTime()) / 60_000))

  return (
    <p className="text-[15px] leading-[22px] break-keep text-muted-foreground tabular-nums">
      {s.asOf(places.newestClock ?? '')}, {minutes < STALE_MINUTES ? s.updatedAgo(minutes) : s.updatedLongAgo(Math.round(minutes / 60))}
    </p>
  )
}
