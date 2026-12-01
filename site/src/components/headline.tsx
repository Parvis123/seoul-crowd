import { LevelStrip } from '@/components/level-strip'
import { LiveStamp } from '@/components/live-stamp'
import { useLanguage } from '@/lib/i18n'
import { CrowdLevel, type PlaceDirectory } from '@/model/place'

export const HEADLINE = 'max-w-3xl font-display text-4xl leading-[1.08] text-balance break-keep sm:text-5xl lg:text-6xl en:text-5xl en:leading-none sm:en:text-6xl lg:en:text-7xl'

/** How many places are crowded right now, in one sentence, with all of them as a strip by crowd level. */
export function Headline({ places }: { places: PlaceDirectory }) {
  const { s } = useLanguage()
  const crowded = places.at(CrowdLevel.crowded).length
  const nearly = places.at(CrowdLevel.slightlyCrowded).length
  return (
    <section>
      <LiveStamp places={places} />
      <h1 className={`mt-2 ${HEADLINE}`}>{crowded ? s.headlineCrowded(crowded) : nearly ? s.headlineNearly(nearly) : s.headlineNone}</h1>
      <LevelStrip places={places} className="mt-7" />
    </section>
  )
}
