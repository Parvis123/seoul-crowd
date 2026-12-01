import { LevelStrip } from '@/components/level-strip'
import { LiveStamp } from '@/components/live-stamp'
import { useNow } from '@/hooks/use-now'
import { useLanguage } from '@/lib/i18n'
import { CrowdLevel, Place, type PlaceDirectory } from '@/model/place'

export const HEADLINE = 'max-w-4xl font-display text-4xl leading-[1.08] text-balance break-keep sm:text-5xl lg:text-6xl en:text-5xl en:leading-none sm:en:text-6xl lg:en:text-7xl'

/** The longest place name a headline will carry, in characters. Korean letters are wider, so fewer fit. */
const NAME_FITS = { en: 24, ko: 13 }

// Each headline has a few wordings. One roll per visit chooses among them, so
// the sentence does not change under the reader when fresh readings arrive.
const ROLL = Math.random()
const pick = <T,>(pool: readonly T[]): T => pool[Math.floor(ROLL * pool.length)]

/** Seoul's clock hour, 0 to 23. */
const seoulHour = (moment: number) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', hour12: false }).format(moment)) % 24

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
      : pick(seoulHour(now) < 5 ? s.headlineNight : s.headlineQuiet)
  const detail = crowded.length === 0 ? s.headlineNowhere : named && crowded.length > 1 ? s.headlineOthers(crowded.length - 1) : null

  return (
    <section>
      <h1 className={`mx-auto text-center ${HEADLINE}`}>{title}</h1>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-muted-foreground">
        {detail && <p>{detail}</p>}
        <LiveStamp places={places} />
      </div>
      <LevelStrip places={places} className="mt-8" />
    </section>
  )
}
