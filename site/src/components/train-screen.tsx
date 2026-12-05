import { ArrowLeftRight, Undo2 } from 'lucide-react'

import { useCrowding } from '@/api/queries'
import { DirectionCard } from '@/components/direction-card'
import { HEADLINE } from '@/components/headline-style'
import { LoadFailed } from '@/components/load-failed'
import { TrainSkeleton } from '@/components/page-skeleton'
import { StationSearch } from '@/components/station-search'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useNow } from '@/hooks/use-now'
import { useTitle } from '@/hooks/use-title'
import { setAddress } from '@/lib/address'
import { setHomeStation, useHomeStation } from '@/lib/home'
import { useLanguage } from '@/lib/i18n'
import { pick } from '@/lib/pick'
import { TrainCrowding } from '@/model/crowding'
import { seoulTime } from '@/model/seoul-time'
import type { Station } from '@/model/station'

/** How many busy stations the first visit offers as shortcuts. */
const SHORTCUTS = 8

/**
 * The first screen: is it hell-train time at your station? Pick a station once
 * and the site opens on it from then on. The station in the address wins, so a
 * link someone sends opens on theirs. `atStart` shows the question again, with
 * a way back to the remembered station; the site's name leads there.
 */
export function TrainScreen({ stationKey, atStart = false }: { stationKey: string | null; atStart?: boolean }) {
  const { lang, s } = useLanguage()
  const { stations, crowding, isError } = useCrowding()
  const home = useHomeStation()
  const now = useNow()

  const wanted = atStart ? null : (stationKey ?? home)
  const asked = stations?.get(wanted ?? '')
  // Only Lines 1 to 8 have train figures. A station without them falls back to the search.
  const station = asked && crowding?.covers(asked) ? asked : null
  useTitle(station?.name(lang))

  const choose = (next: Station) => {
    setHomeStation(next.key)
    setAddress({ station: next.key, view: null })
  }

  if (!stations || !crowding) {
    if (isError) return <LoadFailed />
    // Someone with a station to open waits for it in outline. A first visit gets the question straight away.
    if (wanted) return <TrainSkeleton />
  }

  if (!stations || !crowding || !station) {
    // Back at the question with a station remembered: one tap returns to it.
    const last = stations?.get(home ?? '')
    const remembered = last && crowding?.covers(last) ? last : null
    return (
      <section className="mx-auto flex min-h-[62svh] max-w-xl flex-col items-center justify-center py-10 text-center">
        <h1 className={HEADLINE}>{pick(s.pickTitle)}</h1>
        <p className="mt-4 mb-8 text-muted-foreground">{s.pickHint}</p>
        <StationSearch stations={stations} crowding={crowding} hero onChoose={choose} />
        {remembered && (
          <Button variant="outline" onClick={() => choose(remembered)} className="mt-6 h-10 px-4">
            <Undo2 />
            {s.pickBack(remembered.name(lang))}
          </Button>
        )}
        <p className="mt-10 text-sm text-muted-foreground">{s.pickBusy}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {crowding
            ? crowding.stations.slice(0, SHORTCUTS).map((each) => (
                <Button key={each.key} variant="secondary" onClick={() => choose(each)} className="h-9 px-3">
                  {each.name(lang)}
                </Button>
              ))
            : Array.from({ length: SHORTCUTS }, (_, index) => <Skeleton key={index} className="h-9 w-24" />)}
        </div>
      </section>
    )
  }

  const day = TrainCrowding.today(now)
  const slot = crowding.slotAt(now)
  const outlooks = crowding.outlooks(station, day, slot)
  const missing = crowding.uncovered(station)
  // The headline goes by the worse direction: that is the one worth knowing about.
  const worstBand = outlooks.reduce<number | null>((worst, each) => (each.band !== null && (worst === null || each.band > worst) ? each.band : worst), null)

  return (
    <section className="mt-8 sm:mt-10">
      <StationSearch stations={stations} crowding={crowding} hero={false} onChoose={choose} />
      <h1 className={`mx-auto mt-10 text-center ${HEADLINE}`}>{s.verdictHeadline(worstBand, station.name(lang))}</h1>
      {/* The note, and the plain way back to the first screen: one under the other on a phone, side by side where there is room. */}
      <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-6">
        <p className="text-center text-pretty break-keep text-muted-foreground">{s.usualNote(seoulTime(now).clock, s.dayKinds[day])}</p>
        <Button variant="ghost" onClick={() => setAddress({ view: 'home', station: null }, { push: true })} className="h-9 shrink-0 px-3 text-muted-foreground">
          <ArrowLeftRight />
          {s.changeStation}
        </Button>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {outlooks.map((outlook) => (
          <DirectionCard
            key={`${outlook.line.id}-${outlook.heading}-${outlook.toward ?? ''}`}
            outlook={outlook}
            station={station}
            stations={stations}
            slot={slot}
            slots={crowding.slots}
          />
        ))}
      </div>
      {/* Seoul Metro's figures stop where another operator runs a line, so a station can be missing one of its lines. Better said than left as a gap. */}
      {missing.length > 0 && <p className="mt-4 text-center text-sm text-pretty break-keep text-muted-foreground">{s.noFigures(missing.map((line) => line.name(lang)))}</p>}
    </section>
  )
}
