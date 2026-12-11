import { Info } from 'lucide-react-native'
import { type ComponentRef, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { RefreshControl, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { TrainCrowding } from '@shared/model/crowding'
import type { Line } from '@shared/model/line'
import { halfHour } from '@shared/model/seoul-time'
import type { Station } from '@shared/model/station'

import { useCrowding } from '@/api/queries'
import { tick } from '@/lib/haptics'
import { setHomeStation, useHomeStation } from '@/lib/home'
import { keepLine, lineKept, lineShown } from '@/lib/line-choice'
import { type Shape, rememberShape, shapeOf } from '@/lib/shape'
import { stationShown } from '@/lib/station-shown'
import { onTrainsAgain } from '@/lib/trains-again'
import { useLanguage } from '@/lib/use-language'
import { useNow } from '@/lib/use-now'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { About } from './about'
import { DirectionPlate } from './direction-plate'
import { LoadFailed } from './load-failed'
import { NameBoard } from './name-board'
import { useStationSearch } from './station-search'
import { TrainOutline } from './train-outline'
import { Words } from './words'

/** A first visit opens on the busiest station. As the figures stand that is Seoul Station: two lines, and two ways on the one shown. */
const FIRST_SHAPE: Shape = { rows: 2, spurs: 0, plates: 2 }

/** Keeps what a station's screen is made of, so its outline is the right size on the next visit. Draws nothing. */
function KeepShape({ station, rows, spurs, plates }: Shape & { station: string }) {
  useEffect(() => rememberShape(station, { rows, spurs, plates }), [station, rows, spurs, plates])
  return null
}

/**
 * The first screen: how full are the trains at your station? There is always a station on it: the one
 * chosen here before, and on a first visit the busiest, so the app answers before it asks.
 *
 * The app has no address bar, so the station being looked at is kept here. Opening a neighbour from the
 * board is a look, not a change of station: the reader's own stays, and pressing Trains again on the
 * switch goes back to it. The screen can be pulled down to fetch the figures again.
 *
 * Unlike the site's, it has no headline: each plate's verdict is the answer for its own direction.
 */
export function TrainScreen() {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const insets = useSafeAreaInsets()
  const { stations, crowding, isError, refetch } = useCrowding()
  const home = useHomeStation()
  const now = useNow()
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  /** The key of a neighbour being looked at, or null for the reader's own station. */
  const [looking, setLooking] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  /** The line last chosen on a board's keys. It is followed from station to station, so a look along Line 5 stays on Line 5. */
  const [following, setFollowing] = useState<Line['id'] | null>(null)

  // Choosing a station from the search makes it the reader's own.
  const search = useStationSearch({
    stations,
    crowding,
    onChoose: (chosen) => {
      setHomeStation(chosen.key)
      setLooking(null)
      setFollowing(null)
      scroll.current?.scrollTo({ y: 0, animated: false })
    },
    // The page goes to its top, so the whole board, with the station's name, is in sight above the search.
    onFocus: () => scroll.current?.scrollTo({ y: 0, animated: true }),
  })

  const toTop = () => scroll.current?.scrollTo({ y: 0, animated: false })
  useEffect(
    () =>
      onTrainsAgain(() => {
        setLooking(null)
        setFollowing(null)
        scroll.current?.scrollTo({ y: 0, animated: true })
      }),
    [],
  )

  const refresh = useCallback(async () => {
    setRefreshing(true)
    tick()
    await refetch()
    setRefreshing(false)
  }, [refetch])

  const wanted = looking ?? home
  const station = stationShown({ wanted, home, stations, crowding })

  const frame = (children: ReactNode) => (
    <ScrollView
      ref={scroll}
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: insets.top + 14, paddingBottom: 24 }}
      // A result counts on the first tap, and dragging the page puts the keyboard away.
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.mutedForeground} />}
    >
      {children}
    </ScrollView>
  )

  if (!stations || !crowding) return frame(isError ? <LoadFailed /> : <TrainOutline shape={wanted ? shapeOf(wanted) : FIRST_SHAPE} />)
  if (!station) return frame(<LoadFailed />)

  const day = TrainCrowding.today(now)
  const slot = crowding.slotAt(now)
  // The figures are by half hour, so the note names the half hour, not the minute.
  const span = halfHour(now)
  // The site adds "Not a live reading." The app does not: "usual" already says so.
  const [fact] = s.usualNote(span.from, span.to, s.dayKinds[day])
  const all = crowding.outlooks(station, day, slot)
  const missing = crowding.uncovered(station)

  // A stop on the board opens the station next door if the app has figures for it.
  const opens = (each: Station) => crowding.covers(each)
  const visit = (each: Station) => {
    setLooking(each.key)
    toTop()
  }

  // The lines that have plates, in the plates' order. One is shown at a time: the one being followed, else the one last chosen here, else the first.
  const lines = [...new Set(all.map((each) => each.line))]
  const line = lineShown(lines, [following, lineKept(station.key)])
  const outlooks = all.filter((each) => each.line === line)
  const choose = (each: Line) => {
    setFollowing(each.id)
    keepLine(station.key, each.id)
  }
  // Eungam's loop is its own case, so it is left as it was.
  const branches = outlooks.flatMap(({ line, heading, toward, loop }) => (toward && !loop ? [{ line, heading, toward }] : []))
  const spurs = new Set(branches.filter((each) => stations.stopToward(each.line, station, each.toward)).map((each) => each.line)).size

  return frame(
    <>
      <KeepShape station={station.key} rows={lines.length} spurs={spurs} plates={outlooks.length} />
      <View>
        {line && <NameBoard station={station} stations={stations} lines={lines} line={line} onLine={choose} branches={branches} opens={opens} onOpen={visit} foot={search.foot} joined={search.joined} />}
      </View>
      {search.sign}
      {/* The note is the plates' caption, so it sits nearer to them than to the board, and a size up from the other notes. */}
      <Words style={[TYPE.note(lang), { marginTop: 24, fontSize: 17, lineHeight: 24, color: colors.mutedForeground, textAlign: 'center' }]}>{fact}</Words>
      {/* How to read a plate's chart, said once for the pair so no plate repeats it. */}
      <View style={{ marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
        <Info size={14} color={colors.mutedForeground} strokeWidth={2} />
        <Words style={[TYPE.small(lang), { color: colors.mutedForeground }]}>{s.chartHint}</Words>
      </View>
      <View style={{ marginTop: 12, gap: 12 }}>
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
      </View>
      {/* Seoul Metro's figures stop where another operator runs a line, so a station can be missing one of its lines. Better said than left as a gap. */}
      {missing.length > 0 && <Words style={[TYPE.note(lang), { marginTop: 16, color: colors.mutedForeground }]}>{s.noFigures(missing.map((line) => line.name(lang)))}</Words>}
      <About screen="trains" />
    </>,
  )
}
