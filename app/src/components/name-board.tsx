import { ChevronLeft, ChevronRight } from 'lucide-react-native'
import { type ComponentRef, type ReactNode, useEffect, useRef } from 'react'
import { AccessibilityInfo, Pressable, type Text, View } from 'react-native'

import type { Heading } from '@shared/model/crowding'
import type { Line } from '@shared/model/line'
import type { Station, StationDirectory } from '@shared/model/station'

import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { FONTS } from '@/theme/fonts'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { LineDot } from './line-dot'
import { Words } from './words'

const CHEVRON = 16
const RING = 38
/** A line's key is as tall as a press needs. The outline draws it the same. */
export const LINE_KEY = 44

/**
 * A neighbouring stop, on the side it lies: left for `back`, right for `on`.
 * With a station to open it is a button that opens that station, and a chevron says so.
 * Without one it is only a name, set in from the edge by the chevron's width,
 * so that it lines up with the rows that have one.
 */
function Stop({
  name,
  side,
  note,
  to,
  onOpen,
  under = false,
  over = false,
}: {
  name: string
  side: Heading
  /** Where a branch leads, under its first stop. */
  note?: string
  to: Station | null
  onOpen: (station: Station) => void
  /** A branch's stop, set close under the main one. */
  under?: boolean
  /** A main stop with a branch's stop close under it. */
  over?: boolean
}) {
  const { colors } = useTheme()
  const { lang } = useLanguage()
  const on = side === 'on'
  const Chevron = on ? ChevronRight : ChevronLeft
  const mark = to ? <Chevron size={CHEVRON} strokeWidth={2.4} color={colors.mutedForeground} /> : <View style={{ width: CHEVRON }} />
  const body = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: on ? 'flex-end' : 'flex-start', gap: 2 }}>
        {!on && mark}
        <Words style={[TYPE.neighbour(lang), { flexShrink: 1, color: colors.mutedForeground, textAlign: on ? 'right' : 'left' }]}>{name}</Words>
        {on && mark}
      </View>
      {note && (
        <Words style={[TYPE.small(lang), { fontSize: 12, lineHeight: 16, color: colors.mutedForeground, textAlign: on ? 'right' : 'left' }, on ? { paddingRight: 18 } : { paddingLeft: 18 }]}>
          {note}
        </Words>
      )}
    </>
  )
  const frame = { minHeight: under ? 27 : RING, justifyContent: 'center' } as const
  if (!to) return <View style={frame}>{body}</View>
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={note ? `${name}, ${note}` : name}
      // The row is 38 points tall. The press reaches 44, past the row's own edge, without moving anything.
      // Where a branch's stop sits right under a main one, each reaches away from the other.
      hitSlop={under ? { bottom: 8 } : over ? { top: 9 } : { top: 3, bottom: 3 }}
      onPressIn={tick}
      onPress={() => onOpen(to)}
      style={({ pressed }) => [frame, { opacity: pressed ? 0.6 : 1 }]}
    >
      {body}
    </Pressable>
  )
}

/**
 * The station's name board, after the one on its platform: a band in the
 * colours of its lines, the name in both languages, and for one line the stop
 * before, the stop number in a ring, and the stop after. A station on more
 * than one line has a key for each, and the board lists the stops of the one
 * chosen, as the plates under it show that line's trains. Left is the way of
 * the falling stop numbers and right of the rising ones, which is where each
 * direction plate's arrow points. Where a branch sets out, or a fork's other
 * arm, its first stop is listed too. A stop the app has figures for opens
 * that station. The way to any other station is the board's foot, the search.
 * With `joined`, a sign hangs straight under the board, so its foot is square
 * and has no edge of its own. The station's name is the screen's heading.
 */
export function NameBoard({
  station,
  stations,
  lines,
  line: chosen,
  onLine,
  branches,
  opens,
  onOpen,
  foot,
  joined = false,
}: {
  station: Station
  stations: StationDirectory
  /** The station's lines that have plates, in the plates' order. The band is in their colours, and with more than one each has a key. */
  lines: readonly Line[]
  /** The line whose stops the board lists. */
  line: Line
  onLine: (line: Line) => void
  /** The ways out that are not one of a line's two main ones: a branch that starts here, or a fork's other arm. */
  branches: readonly { line: Line; heading: Heading; toward: string }[]
  /** Whether the app has train figures for a station, so that its stop can lead there. */
  opens: (station: Station) => boolean
  onOpen: (station: Station) => void
  /** The board's last row: the search for another station. */
  foot?: ReactNode
  joined?: boolean
}) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const other = lang === 'en' ? 'ko' : 'en'
  // When the board changes station, VoiceOver goes to the new name, so the change is heard.
  const name = useRef<ComponentRef<typeof Text>>(null)
  const shown = useRef(station.key)
  useEffect(() => {
    if (shown.current === station.key) return
    shown.current = station.key
    if (name.current) AccessibilityInfo.sendAccessibilityEvent(name.current, 'focus')
  }, [station.key])
  const rows = [chosen].flatMap((line) => {
    const place = stations.neighbours(line, station)
    if (!place) return []
    // A branch is shown by its first stop, on the side its plate's arrow points.
    const spurs = branches.flatMap((each) => {
      const next = each.line === line ? stations.stopToward(line, station, each.toward) : null
      return next ? [{ ...each, next }] : []
    })
    return [{ line, ...place, spurs }]
  })
  const stop = (line: Line, named: string) => {
    const there = stations.stationAt(line, named)
    return { name: stations.stopName(line, named, lang), to: there && opens(there) ? there : null, onOpen }
  }

  return (
    <View
      accessibilityLabel={s.boardLabel}
      style={[
        { overflow: 'hidden', borderRadius: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
        joined && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottomWidth: 0 },
      ]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 12, flexDirection: 'row' }}>
        {lines.map((line) => (
          <View key={line.id} style={{ flex: 1, backgroundColor: line.color }} />
        ))}
      </View>
      <View style={{ alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingTop: 18 }}>
        <Words ref={name} accessibilityRole="header" style={[TYPE.boardName(lang), { color: colors.cardForeground, textAlign: 'center' }]}>
          {station.name(lang)}
        </Words>
        <Words accessibilityLanguage={other} style={[TYPE.small(other), { lineHeight: 17, marginVertical: -2, color: colors.mutedForeground, textAlign: 'center' }]}>
          {station.name(other)}
        </Words>
      </View>
      {/* A station on more than one line shows one at a time. Each line has a key, and the chosen one is in the plates' ground. */}
      {lines.length > 1 && (
        <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 16 }}>
          {lines.map((line) => {
            const on = line === chosen
            return (
              <Pressable
                key={line.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={line.name(lang)}
                onPressIn={on ? undefined : tick}
                onPress={() => onLine(line)}
                style={({ pressed }) => ({
                  flex: 1,
                  height: LINE_KEY,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: on ? colors.plate : colors.border,
                  backgroundColor: on ? colors.plate : 'transparent',
                  opacity: pressed && !on ? 0.6 : 1,
                })}
              >
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <LineDot line={line} />
                </View>
                <Words numberOfLines={1} maxFontSizeMultiplier={1.2} style={[TYPE.plateLabel(lang), { flexShrink: 1, color: on ? colors.plateForeground : colors.mutedForeground }]}>
                  {line.name(lang)}
                </Words>
              </Pressable>
            )
          })}
        </View>
      )}
      {rows.length > 0 && (
        <View style={{ gap: 8, paddingHorizontal: 10, paddingTop: 14 }}>
          {rows.map(({ line, code, back, on, spurs }) => {
            const spur = (side: Heading) =>
              spurs
                .filter((each) => each.heading === side)
                .map((each) => <Stop key={each.toward} {...stop(line, each.next)} side={side} note={s.routeToward(stations.stopName(line, each.toward, lang))} under />)
            const over = (side: Heading) => spurs.some((each) => each.heading === side)
            return (
              <View key={line.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ flex: 1 }}>{back && <Stop {...stop(line, back)} side="back" over={over('back')} />}</View>
                  <View
                    accessible
                    accessibilityRole="image"
                    accessibilityLabel={s.stopLabel(line.name(lang), code)}
                    style={{ width: RING, height: RING, borderRadius: RING / 2, borderWidth: 4, borderColor: line.color, alignItems: 'center', justifyContent: 'center' }}
                  >
                    {/* The number's line is as tall as the ring's inside, so no figure is cut off and it sits in the middle. Overpass's figures sit a little high, so it is set a point down. */}
                    <Words maxFontSizeMultiplier={1} style={{ width: RING - 8, textAlign: 'center', color: colors.cardForeground, fontFamily: FONTS.sansExtra, fontSize: 12, lineHeight: RING - 8, top: 1 }}>
                      {code}
                    </Words>
                  </View>
                  <View style={{ flex: 1 }}>{on && <Stop {...stop(line, on)} side="on" over={over('on')} />}</View>
                </View>
                {/* A branch's first stop is listed under the main one on its side, with where it leads. */}
                {spurs.length > 0 && (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: -6 }}>
                    <View style={{ flex: 1 }}>{spur('back')}</View>
                    <View style={{ width: RING }} />
                    <View style={{ flex: 1 }}>{spur('on')}</View>
                  </View>
                )}
              </View>
            )
          })}
        </View>
      )}
      {foot}
    </View>
  )
}
