import { Info } from 'lucide-react-native'
import { type ComponentRef, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { RefreshControl, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { TrainCrowding } from '@shared/model/crowding'
import { halfHour } from '@shared/model/seoul-time'
import type { Station } from '@shared/model/station'

import { useCrowding } from '@/api/queries'
import { tick } from '@/lib/haptics'
import { setHomeStation, useHomeStation } from '@/lib/home'
import { boardKeys, keyShown, underKey } from '@shared/view/board-keys'
import { keepLine, lineKept } from '@/lib/line-choice'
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
import { TopBar } from './top-bar'
import { TrainOutline } from './train-outline'
import { Words } from './words'

/** A first visit opens on the busiest station. As the figures stand that is Seoul Station: two lines, and two ways on the one shown. */
const FIRST_SHAPE: Shape = { rows: 2, plates: 2 }

/** Keeps what a station's screen is made of, so its outline is the right size on the next visit. Draws nothing. */
function KeepShape({ station, rows, plates }: Shape & { station: string }) {
  useEffect(() => rememberShape(station, { rows, plates }), [station, rows, plates])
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
  /** The key last chosen on a board. It is followed from station to station, so a look along Line 5 stays on Line 5. */
  const [following, setFollowing] = useState<string | null>(null)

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
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: insets.top + 8, paddingBottom: 24 }}
      // A result counts on the first tap, and dragging the page puts the keyboard away.
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.mutedForeground} />}
    >
      <TopBar />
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

  // A key for each line that has plates, and for each branch that leaves here. One is shown at a time: the one being followed, else the one last chosen here, else the first.
  const keys = boardKeys(all).map((key) => ({
    ...key,
    spoken: key.toward === null ? key.line.name(lang) : s.branchLabel(key.line.name(lang), stations.stopName(key.line, key.toward, lang)),
  }))
  const key = keyShown(keys, [following, lineKept(station.key)])
  const outlooks = key ? underKey(all, key) : []
  const choose = (each: { id: string }) => {
    setFollowing(each.id)
    keepLine(station.key, each.id)
  }

  return frame(
    <>
      <KeepShape station={station.key} rows={keys.length} plates={outlooks.length} />
      <View>
        {key && <NameBoard station={station} stations={stations} keys={keys} chosen={key} onKey={choose} opens={opens} onOpen={visit} foot={search.foot} joined={search.joined} />}
      </View>
      {/* The results lie over what is below instead of pushing it down, so nothing on the screen moves as they come and go.
          They hang inside this frame, not from the board, because iOS only passes a touch to a view inside its parent's bounds. */}
      <View>
        {search.sign && (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1, borderBottomLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: colors.card, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 14 } }}>
            {search.sign}
          </View>
        )}
        {/* What is under the results is dimmed and set aside while they are up. */}
        <View pointerEvents={search.sign ? 'none' : 'auto'} accessibilityElementsHidden={!!search.sign} importantForAccessibility={search.sign ? 'no-hide-descendants' : 'auto'} style={{ opacity: search.sign ? 0.25 : 1 }}>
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
        </View>
      </View>
    </>,
  )
}
