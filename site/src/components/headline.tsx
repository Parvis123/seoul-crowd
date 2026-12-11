import { PLACES_HEADLINE } from '@/components/headline-style'
import { ReadingStamp } from '@/components/reading-stamp'
import { useNow } from '@/hooks/use-now'
import { useLanguage } from '@/lib/i18n'
import { pick } from '@/lib/pick'
import { isStale } from '@shared/reading-age'
import { CrowdLevel, Place, type PlaceDirectory } from '@shared/model/place'
import { seoulTime } from '@shared/model/seoul-time'

/** The longest place name a headline will carry, in characters. Korean letters are wider, so fewer fit. */
const NAME_FITS = { en: 25, ko: 13 }

/**
 * The Places screen in one sentence. Only crowded places make the headline:
 * it names the most crowded one whose name is short enough to fit, and the
 * line under it counts the rest. With nothing crowded, the city is quiet, or
 * between midnight and five, asleep. Once the newest reading is over an hour
 * old the sentence is in the past tense, and no longer says "right now".
 */
export function Headline({ places }: { places: PlaceDirectory }) {
  const { lang, s } = useLanguage()
  const now = useNow()
  const crowded = places.at(CrowdLevel.crowded).sort(Place.byCrowding)
  const named = crowded.find((place) => place.name(lang).length <= NAME_FITS[lang])

  const stale = isStale(places.readAt, now)

  const title = stale
    ? named
      ? s.headlineCrowdedStale(named.name(lang))
      : crowded.length
        ? s.headlineCountStale(crowded.length)
        : s.headlineNowhereStale
    : named
      ? pick(s.headlineCrowded)(named.name(lang))
      : crowded.length
        ? s.headlineCount(crowded.length)
        : pick(seoulTime(now).hour < 5 ? s.headlineNight : s.headlineQuiet)
  const others = named && crowded.length > 1 ? crowded.length - 1 : 0
  // An old reading with nothing crowded has said so in its headline already.
  const detail = crowded.length === 0 ? (stale ? null : s.headlineNowhere) : others ? (stale ? s.headlineOthersStale(others) : s.headlineOthers(others)) : null

  return (
    <section className="flex flex-col gap-2.5 text-center">
      <h1 className={PLACES_HEADLINE}>{title}</h1>
      {detail && <p className="text-[15px] leading-[22px] break-keep text-muted-foreground">{detail}</p>}
      <ReadingStamp readAt={places.readAt} clock={places.newestClock} />
    </section>
  )
}
