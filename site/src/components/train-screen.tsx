import { Undo2 } from 'lucide-react'
import { useEffect } from 'react'

import { useCrowding } from '@/api/queries'
import { DirectionPlate } from '@/components/direction-plate'
import { HEADLINE, TRAIN_HEADLINE } from '@/components/headline-style'
import { LoadFailed } from '@/components/load-failed'
import { NameBoard } from '@/components/name-board'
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
import { type Shape, rememberShape, shapeOf } from '@/lib/shape'
import { TrainCrowding } from '@/model/crowding'
import { halfHour } from '@/model/seoul-time'
import type { Station } from '@/model/station'

/** How many busy stations the first visit offers as shortcuts. */
const SHORTCUTS = 8

/** Keeps what a station's screen is made of, so its outline is the right size on the next visit. Draws nothing. */
function KeepShape({ station, rows, spurs, plates }: Shape & { station: string }) {
  useEffect(() => rememberShape(station, { rows, spurs, plates }), [station, rows, spurs, plates])
  return null
}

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
    if (wanted) return <TrainSkeleton shape={shapeOf(wanted)} />
  }

  if (!stations || !crowding || !station) {
    // Back at the question with a station remembered: one tap returns to it.
    const last = stations?.get(home ?? '')
    const remembered = last && crowding?.covers(last) ? last : null
    return (
      <section className="mx-auto flex min-h-[62svh] max-w-xl flex-col items-center justify-center py-10 text-center">
        <h1 className={HEADLINE}>{pick(s.pickTitle)}</h1>
        <p className="mt-4 mb-8 text-muted-foreground">{s.pickHint}</p>
        <StationSearch stations={stations} crowding={crowding} onChoose={choose} />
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
  const open = (each: Station) => setAddress({ station: each.key, view: null }, { push: true })

  // The board shows the lines that have plates, in the plates' order.
  const lines = [...new Set(outlooks.map((each) => each.line))]
  // Eungam's loop is its own case, so it is left as it was.
  const branches = outlooks.flatMap(({ line, heading, toward, loop }) => (toward && !loop ? [{ line, heading, toward }] : []))
  const spurs = new Set(branches.filter((each) => stations.stopToward(each.line, station, each.toward)).map((each) => each.line)).size

  return (
    <section className="mt-[18px] sm:mt-10">
      <KeepShape station={station.key} rows={lines.length} spurs={spurs} plates={outlooks.length} />
      {/* "Change station" leads to the first screen, the question, where the search is. */}
      <NameBoard
        station={station}
        stations={stations}
        lines={lines}
        branches={branches}
        opens={opens}
        onOpen={open}
        onChange={() => setAddress({ view: 'home', station: null }, { push: true })}
      />
      {/* Centred, so the board, the headline and the note read as one sign. The plates below keep their left edge. */}
      <div className="mt-7 flex flex-col gap-2.5 text-center">
        <h1 className={TRAIN_HEADLINE}>{s.verdictHeadline(worstBand)}</h1>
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
            onOpen={open}
          />
        ))}
      </div>
      {/* Seoul Metro's figures stop where another operator runs a line, so a station can be missing one of its lines. Better said than left as a gap. */}
      {missing.length > 0 && <p className="mt-4 text-[15px] leading-[22px] break-keep text-muted-foreground">{s.noFigures(missing.map((line) => line.name(lang)))}</p>}
    </section>
  )
}
