import { Info } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useCrowding } from '@/api/queries'
import { DirectionPlate } from '@/components/direction-plate'
import { LoadFailed } from '@/components/load-failed'
import { NameBoard } from '@/components/name-board'
import { TrainSkeleton } from '@/components/page-skeleton'
import { useStationSearch } from '@/components/station-search'
import { useNow } from '@/hooks/use-now'
import { useTitle } from '@/hooks/use-title'
import { setAddress } from '@/lib/address'
import { setHomeStation, useHomeStation } from '@/lib/home'
import { useLanguage } from '@/lib/i18n'
import { keepLine, lineKept } from '@/lib/line-choice'
import { type Shape, rememberShape, shapeOf } from '@/lib/shape'
import { TrainCrowding } from '@shared/model/crowding'
import { halfHour } from '@shared/model/seoul-time'
import type { Station } from '@shared/model/station'
import { boardKeys, keyShown, underKey } from '@shared/view/board-keys'

/** A first visit opens on the busiest station. As the figures stand that is Seoul Station: two lines, and two ways on the one shown. */
const FIRST_SHAPE: Shape = { rows: 2, plates: 2 }

/** Keeps what a station's screen is made of, so its outline is the right size on the next visit. Draws nothing. */
function KeepShape({ station, rows, plates }: Shape & { station: string }) {
  useEffect(() => rememberShape(station, { rows, plates }), [station, rows, plates])
  return null
}

/**
 * The first screen: how full are the trains at your station? There is always a
 * station on it. The one in the address wins, so a link someone sends opens on
 * theirs. Without one it is the station chosen here before, and on a first
 * visit the busiest, so the site answers before it asks. The search for another
 * is the foot of the name board, and choosing one there makes it the reader's
 * own. `atStart` is the way back to that one; pressing Trains again leads there.
 *
 * It has no headline: each plate's verdict is the answer for its own direction.
 * A station on more than one line shows one line at a time, chosen by the keys
 * on its board, so there are never more than two plates.
 */
export function TrainScreen({ stationKey, atStart = false }: { stationKey: string | null; atStart?: boolean }) {
  const { lang, s } = useLanguage()
  const { stations, crowding, isError } = useCrowding()
  const home = useHomeStation()
  const now = useNow()
  const heading = useRef<HTMLHeadingElement>(null)
  // Set when a station is chosen here, so the screen that follows can take the focus.
  const arrived = useRef(false)
  /** The key last chosen on a board. It is followed from station to station, so a look along Line 5 stays on Line 5. */
  const [following, setFollowing] = useState<string | null>(null)

  const wanted = atStart ? home : (stationKey ?? home)
  // Only Lines 1 to 8 have train figures. A station without them gives way to the reader's own, and failing that to the busiest.
  const withFigures = (key: string | null) => {
    const found = stations?.get(key ?? '')
    return found && crowding?.covers(found) ? found : null
  }
  const station = withFigures(wanted) ?? withFigures(home) ?? crowding?.stations[0] ?? null
  useTitle(station?.name(lang))

  // Choosing a station swaps the whole screen, and the search that had the focus is gone.
  // The station's name takes it, so a keyboard or a screen reader carries on from there.
  const shown = station?.key
  useEffect(() => {
    if (!arrived.current || !shown) return
    arrived.current = false
    heading.current?.focus()
  }, [shown])

  const search = useStationSearch({
    stations,
    crowding,
    onChoose: (next) => {
      arrived.current = true
      setFollowing(null)
      setHomeStation(next.key)
      setAddress({ station: next.key, view: null })
    },
  })

  if (!stations || !crowding) return isError ? <LoadFailed /> : <TrainSkeleton shape={wanted ? shapeOf(wanted) : FIRST_SHAPE} />
  if (!station) return <LoadFailed />

  const day = TrainCrowding.today(now)
  const slot = crowding.slotAt(now)
  // The figures are by half hour, so the note names the half hour, not the minute. "Usual" says they are not a live reading.
  const span = halfHour(now)
  const [fact] = s.usualNote(span.from, span.to, s.dayKinds[day])
  const all = crowding.outlooks(station, day, slot)
  const missing = crowding.uncovered(station)

  // A stop on the board, or a plate's heading, opens the station next door if the site has figures for it.
  // That is a look, not a change of station, so the remembered one stays.
  const opens = (each: Station) => crowding.covers(each)
  const visit = (each: Station) => setAddress({ station: each.key, view: null }, { push: true })

  // A key for each line that has plates, and for each branch that leaves here. One is shown at a time:
  // the one being followed, else the one last chosen here, else the first.
  const keys = boardKeys(all).map((key) => ({
    ...key,
    spoken: key.toward === null ? key.line.name(lang) : s.branchLabel(key.line.name(lang), stations.stopName(key.line, key.toward, lang)),
  }))
  const key = keyShown(keys, [following, lineKept(station.key)])
  if (!key) return <LoadFailed />
  const outlooks = underKey(all, key)
  const choose = (each: { id: string }) => {
    setFollowing(each.id)
    keepLine(station.key, each.id)
  }

  return (
    <section>
      <KeepShape station={station.key} rows={keys.length} plates={outlooks.length} />
      <NameBoard station={station} stations={stations} keys={keys} chosen={key} onKey={choose} opens={opens} onOpen={visit} joined={search.joined} foot={search.foot} heading={heading} />
      {/* The results lie over what is below instead of pushing it down, so nothing on the screen moves as they come and go. */}
      <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
        {search.sign && <div className="z-10 self-start">{search.sign}</div>}
        {/* What is under the results is dimmed and set aside while they are up. */}
        <div inert={search.joined} className={`transition-opacity motion-reduce:transition-none ${search.joined ? 'opacity-25' : ''}`}>
          {/* The note is the plates' caption, so it sits nearer to them than to the board, and a size up from the other notes. */}
          <p className="mt-6 text-center text-[17px] leading-6 break-keep text-muted-foreground tabular-nums">{fact}</p>
          {/* How to read a plate's chart, said once for the pair so no plate repeats it. */}
          <p className="mt-1 flex items-center justify-center gap-[5px] text-[13px] leading-[17px] break-keep text-muted-foreground">
            <Info className="size-3.5 shrink-0 -translate-y-px" aria-hidden="true" />
            {s.chartHint}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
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
        </div>
      </div>
    </section>
  )
}
