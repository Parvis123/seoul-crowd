import { PLACES_HEADLINE } from '@/components/headline-style'
import { ReadingStamp } from '@/components/reading-stamp'
import { useNow } from '@/hooks/use-now'
import { useLanguage } from '@/lib/i18n'
import { pick } from '@/lib/pick'
import { CrowdLevel, Place, type PlaceDirectory } from '@/model/place'
import { seoulTime } from '@/model/seoul-time'

/** The longest place name a headline will carry, in characters. Korean letters are wider, so fewer fit. */
const NAME_FITS = { en: 25, ko: 13 }

/**
 * The Places screen in one sentence. Only crowded places make the headline:
 * it names the most crowded one whose name is short enough to fit, and the
 * line under it counts the rest. With nothing crowded, the city is quiet, or
 * between midnight and five, asleep.
 */
export function Headline({ places }: { places: PlaceDirectory }) {
  const { lang, s } = useLanguage()
  const now = useNow()
  const crowded = places.at(CrowdLevel.crowded).sort(Place.byCrowding)
  const named = crowded.find((place) => place.name(lang).length <= NAME_FITS[lang])

  const title = named
    ? pick(s.headlineCrowded)(named.name(lang))
    : crowded.length
      ? s.headlineCount(crowded.length)
      : pick(seoulTime(now).hour < 5 ? s.headlineNight : s.headlineQuiet)
  const detail = crowded.length === 0 ? s.headlineNowhere : named && crowded.length > 1 ? s.headlineOthers(crowded.length - 1) : null

  return (
    <section className="flex flex-col gap-2.5 text-center">
      <h1 className={PLACES_HEADLINE}>{title}</h1>
      {detail && <p className="text-[15px] leading-[22px] break-keep text-muted-foreground">{detail}</p>}
      <ReadingStamp places={places} />
    </section>
  )
}
