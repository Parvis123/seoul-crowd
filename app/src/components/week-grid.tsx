import { Info } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'

import type { Place } from '@shared/model/place'
import { seoulTime } from '@shared/model/seoul-time'
import { formatPeople } from '@shared/strings'

import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { useNow } from '@/lib/use-now'
import { type Cell, cellAt, labelled } from '@shared/view/week-cell'
import { levelColors } from '@/theme/colors'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { LevelKey } from './level-key'
import { Words } from './words'

/** The width kept on the left for the days' names, and the height of a row of squares. */
const GUTTER = 36
const ROW = 34

const same = (a: Cell | null, b: Cell) => a?.day === b.day && a.hour === b.hour

/**
 * One square per hour of the week. Its colour is the crowd level the city usually gives that hour, and it
 * is stronger the busier the hour is for this place. With a file too old to carry the levels, the squares
 * are one colour and only the strength speaks.
 *
 * The squares are small, so nothing depends on hitting one exactly. The whole grid is one surface: slide a
 * finger along it to read the squares, each with a tick, or tap one. The square last read stays held, and
 * a tap on it lets go. The value shows on a steady line above, and a line under the grid says it can be read. Moving up or down still scrolls the sheet.
 * VoiceOver reads the grid as one control and steps through the hours.
 */
export function WeekGrid({ place }: { place: Place }) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const tones = levelColors(colors)
  const levels = place.usualLevels
  const busiest = place.busiestHour
  // Read from the app's clock, so the square for "now" moves on at the hour while a sheet stays open.
  const now: Cell = seoulTime(useNow())
  // What the finger is on, and what it last left or tapped. The readout follows the first, then the second, then "now".
  const [pointed, setPointed] = useState<Cell | null>(null)
  const [held, setHeld] = useState<Cell | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const active = pointed ?? held ?? now

  const value = place.grid[active.day]?.[active.hour] ?? null
  const level = levels?.[active.day]?.[active.hour] ?? null
  const time = `${s.daysLong[active.day]} ${s.hour(active.hour)}`
  const said = (cell: Cell) => {
    const label = `${s.daysLong[cell.day]} ${s.hour(cell.hour)}`
    const people = place.grid[cell.day]?.[cell.hour] ?? null
    const usual = levels?.[cell.day]?.[cell.hour]
    if (people === null) return s.cellEmpty(label)
    const count = formatPeople(lang, people)
    return usual ? s.cellLevel(label, s.levels[usual.korean] ?? usual.korean, count) : s.cellPeople(label, count)
  }

  const gesture = useMemo(() => {
    const read = (x: number, y: number) => {
      const cell = cellAt(x, y, size, GUTTER)
      if (!cell) return
      setPointed((was) => {
        if (!same(was, cell)) tick()
        return same(was, cell) ? was : cell
      })
    }
    // Sideways reads the squares. Up or down is left to the sheet's own scrolling.
    const slide = Gesture.Pan()
      .runOnJS(true)
      .activeOffsetX([-6, 6])
      .failOffsetY([-12, 12])
      .onStart((event) => read(event.x, event.y))
      .onUpdate((event) => read(event.x, event.y))
      .onEnd((event) => setHeld(cellAt(event.x, event.y, size, GUTTER)))
      .onFinalize(() => setPointed(null))
    const tap = Gesture.Tap()
      .runOnJS(true)
      .onEnd((event) => {
        const cell = cellAt(event.x, event.y, size, GUTTER)
        if (!cell) return
        tick()
        setHeld((was) => (same(was, cell) ? null : cell))
      })
    return Gesture.Exclusive(slide, tap)
  }, [size])

  // VoiceOver steps an hour at a time, on from Sunday's last to Monday's first.
  const step = (by: number) => {
    const at = (active.day * 24 + active.hour + by + 168) % 168
    setHeld({ day: Math.floor(at / 24), hour: at % 24 })
  }

  const ink = colors.plateForeground
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 12, rowGap: 4 }}>
        <Words accessibilityRole="header" style={[TYPE.plateTitle(lang), { color: ink }]}>
          {s.weekTitle}
        </Words>
        {busiest && <Words style={[TYPE.small(lang), { fontSize: 14, lineHeight: 18, color: colors.plateQuiet }]}>{s.weekBusiest(s.daysLong[busiest.day], s.hour(busiest.hour))}</Words>}
      </View>

      {/* The readout: the hour being read, the level it usually has, and the people under it. It keeps its height, so the grid never shifts as it changes. */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ marginVertical: 12, minHeight: 59, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.plateRule, paddingVertical: 10 }}
      >
        <View style={{ flexShrink: 1, gap: 2 }}>
          <Words style={[TYPE.rowName(lang), { color: ink }]}>{same(active, now) ? s.weekNow(time) : time}</Words>
          <Words style={[TYPE.small(lang), { color: colors.plateQuiet, fontVariant: ['tabular-nums'] }]}>{value === null ? s.noReading : s.usuallyPeople(formatPeople(lang, value))}</Words>
        </View>
        {level && value !== null && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: tones[level.rank] }} />
            <Words style={[TYPE.rowEnd(lang), { lineHeight: 21, color: ink }]}>{s.usuallyLevel(s.levels[level.korean] ?? level.korean)}</Words>
          </View>
        )}
      </View>

      <GestureDetector gesture={gesture}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={s.weekTitle}
          accessibilityValue={{ text: said(active) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={({ nativeEvent }) => step(nativeEvent.actionName === 'increment' ? 1 : -1)}
          onLayout={({ nativeEvent }) => setSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height })}
        >
          {place.grid.map((row, day) => (
            <View key={day} style={{ height: ROW, flexDirection: 'row', alignItems: 'center' }}>
              <Words maxFontSizeMultiplier={1} style={[TYPE.tick(lang), { width: GUTTER, color: day === active.day ? ink : colors.plateQuiet, fontVariant: undefined }]}>
                {s.days[day]}
              </Words>
              {row.map((people, hour) => {
                const cell = { day, hour }
                const usual = levels?.[day]?.[hour]
                const share = people === null ? 0 : place.weekShare(people)
                const on = same(active, cell)
                const ring = on ? { borderWidth: 2, borderColor: ink } : same(now, cell) ? { borderWidth: 1, borderColor: `${ink}B3` } : same(held, cell) ? { borderWidth: 1, borderColor: `${ink}66` } : null
                return (
                  <View key={hour} style={{ flex: 1, height: ROW, padding: 1.5 }}>
                    <View style={[{ flex: 1, borderRadius: 3, overflow: 'hidden', backgroundColor: people === null ? colors.plateRule : 'transparent' }, on && { transform: [{ scale: 1.1 }] }]}>
                      {people !== null && <View style={{ flex: 1, backgroundColor: usual ? tones[usual.rank] : colors.heat, opacity: usual ? 0.38 + 0.62 * share : 0.1 + 0.9 * share }} />}
                      {ring && <View style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 3 }, ring]} />}
                    </View>
                  </View>
                )
              })}
            </View>
          ))}
        </View>
      </GestureDetector>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ marginTop: 6, marginLeft: GUTTER, flexDirection: 'row' }}>
        {Array.from({ length: 24 }, (_, hour) => (
          <View key={hour} style={{ flex: 1, height: 15 }}>
            {labelled(hour, active.hour) && (
              <Words numberOfLines={1} maxFontSizeMultiplier={1} style={[TYPE.tick(lang), { position: 'absolute', left: 0, width: 60, lineHeight: 15, color: hour === active.hour ? ink : colors.plateQuiet }]}>
                {s.hour(hour)}
              </Words>
            )}
          </View>
        ))}
      </View>
      {/* The same info mark as the hint over the train plates, so the two read as a pair. */}
      <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Info size={14} color={colors.plateQuiet} strokeWidth={2} />
        <Words style={[TYPE.small(lang), { flexShrink: 1, color: colors.plateQuiet }]}>{s.weekHint}</Words>
      </View>
      {levels && (
        <View style={{ marginTop: 12 }}>
          <LevelKey />
        </View>
      )}
    </View>
  )
}
