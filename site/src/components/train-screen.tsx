import { useEffect, useRef } from 'react'

import { useCrowding } from '@/api/queries'
import { DirectionPlate } from '@/components/direction-plate'
import { TRAIN_HEADLINE } from '@/components/headline-style'
import { LoadFailed } from '@/components/load-failed'
import { NameBoard } from '@/components/name-board'
import { TrainSkeleton } from '@/components/page-skeleton'
import { useStationSearch } from '@/components/station-search'
import { useNow } from '@/hooks/use-now'
import { useTitle } from '@/hooks/use-title'
import { setAddress } from '@/lib/address'
import { setHomeStation, useHomeStation } from '@/lib/home'
import { useLanguage } from '@/lib/i18n'
import { type Shape, rememberShape, shapeOf } from '@/lib/shape'
import { TrainCrowding } from '@shared/model/crowding'
import { halfHour } from '@shared/model/seoul-time'
import type { Station } from '@shared/model/station'

/** A first visit opens on the busiest station. As the figures stand that is Seoul Station: two lines, four ways. */
const FIRST_SHAPE: Shape = { rows: 2, spurs: 0, plates: 4 }

/** Keeps what a station's screen is made of, so its outline is the right size on the next visit. Draws nothing. */
function KeepShape({ station, rows, spurs, plates }: Shape & { station: string }) {
  useEffect(() => rememberShape(station, { rows, spurs, plates }), [station, rows, spurs, plates])
  return null
}

/**
 * The first screen: is it hell-train time at your station? There is always a
 * station on it. The one in the address wins, so a link someone sends opens on
 * theirs. Without one it is the station chosen here before, and on a first
 * visit the busiest, so the site answers before it asks. The search for another
 * is the foot of the name board, and choosing one there makes it the reader's
 * own. `atStart` is the way back to that one; the site's name leads there.
 */
export function TrainScreen({ stationKey, atStart = false }: { stationKey: string | null; atStart?: boolean }) {
  const { lang, s } = useLanguage()
  const { stations, crowding, isError } = useCrowding()
  const home = useHomeStation()
  const now = useNow()
  const heading = useRef<HTMLHeadingElement>(null)
  // Set when a station is chosen here, so the screen that follows can take the focus.
  const arrived = useRef(false)

  const wanted = atStart ? home : (stationKey ?? home)
  // Only Lines 1 to 8 have train figures. A station without them gives way to the reader's own, and failing that to the busiest.
  const withFigures = (key: string | null) => {
    const found = stations?.get(key ?? '')
    return found && crowding?.covers(found) ? found : null
  }
  const station = withFigures(wanted) ?? withFigures(home) ?? crowding?.stations[0] ?? null
  useTitle(station?.name(lang))

  // Choosing a station swaps the whole screen, and the search that had the focus is gone.
  // The answer takes it, so a keyboard or a screen reader carries on from there.
  const shown = station?.key
  useEffect(() => {
    if (!arrived.current || !shown) return
    arrived.current = false
    heading.current?.focus()
  }, [shown])

  const choose = (next: Station) => {
    arrived.current = true
    setHomeStation(next.key)
    setAddress({ station: next.key, view: null })
  }
  const search = useStationSearch({ stations, crowding, onChoose: choose })

  if (!stations || !crowding) return isError ? <LoadFailed /> : <TrainSkeleton shape={wanted ? shapeOf(wanted) : FIRST_SHAPE} />
  if (!station) return <LoadFailed />

  const day = TrainCrowding.today(now)
  const slot = crowding.slotAt(now)
  // The figures are by half hour, so the note names the half hour, not the minute.
  const span = halfHour(now)
  const [fact, caveat] = s.usualNote(span.from, span.to, s.dayKinds[day])
  const outlooks = crowding.outlooks(station, day, slot)
  const missing = crowding.uncovered(station)
  // The headline goes by the worse direction: that is the one worth knowing about.
  const worstBand = outlooks.reduce<number | null>((worst, each) => (each.band !== null && (worst === null || each.band > worst) ? each.band : worst), null)

  // A stop on the board, or a plate's arrow, opens the station next door if the site has figures for it.
  // That is a look, not a change of station, so the remembered one stays.
  const opens = (each: Station) => crowding.covers(each)
  const visit = (each: Station) => setAddress({ station: each.key, view: null }, { push: true })

  // The board shows the lines that have plates, in the plates' order.
  const lines = [...new Set(outlooks.map((each) => each.line))]
  // Eungam's loop is its own case, so it is left as it was.
  const branches = outlooks.flatMap(({ line, heading, toward, loop }) => (toward && !loop ? [{ line, heading, toward }] : []))
  const spurs = new Set(branches.filter((each) => stations.stopToward(each.line, station, each.toward)).map((each) => each.line)).size

  return (
    <section className="mt-[18px] sm:mt-10">
      <KeepShape station={station.key} rows={lines.length} spurs={spurs} plates={outlooks.length} />
      <NameBoard
        station={station}
        stations={stations}
        lines={lines}
        branches={branches}
        opens={opens}
        onOpen={visit}
        joined={search.joined}
        foot={search.foot}
      />
      {search.sign}
      {/* Centred, so the board, the headline and the note read as one sign. The plates below keep their left edge. */}
      <div className="mt-7 flex flex-col gap-2.5 text-center">
        <h1 ref={heading} tabIndex={-1} className={`outline-none ${TRAIN_HEADLINE}`}>
          {s.verdictHeadline(worstBand)}
        </h1>
        {/* Two sentences. A phone has no room for both on a line, so each takes its own. */}
        <p className="text-[15px] leading-[22px] break-keep text-muted-foreground">
          <span className="max-sm:block">{fact}</span> <span className="max-sm:block">{caveat}</span>
        </p>
      </div>
      <div className="mt-[22px] grid gap-3 sm:grid-cols-2">
        {outlooks.map((outlook) => (
          <DirectionPlate
            key={`${outlook.line.id}-${outlook.heading}-${outlook.toward ?? ''}`}
            outlook={outlook}
            station={station}
            stations={stations}
            slot={slot}
            slots={crowding.slots}
            opens={opens}
            onOpen={visit}
          />
        ))}
      </div>
      {/* Seoul Metro's figures stop where another operator runs a line, so a station can be missing one of its lines. Better said than left as a gap. */}
      {missing.length > 0 && <p className="mt-4 text-[15px] leading-[22px] break-keep text-muted-foreground">{s.noFigures(missing.map((line) => line.name(lang)))}</p>}
    </section>
  )
}
