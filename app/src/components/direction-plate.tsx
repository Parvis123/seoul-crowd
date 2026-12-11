import { ArrowLeft, ArrowRight } from 'lucide-react-native'
import { Pressable, View } from 'react-native'

import { type Outlook, bandOf } from '@shared/model/crowding'
import type { Station, StationDirectory } from '@shared/model/station'

import { aheadLine } from '@/lib/ahead-line'
import { tick } from '@/lib/haptics'
import { nextStop } from '@/lib/next-stop'
import { plateLabel } from '@/lib/plate-label'
import { useLanguage } from '@/lib/use-language'
import { levelColors } from '@/theme/colors'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { LineDot } from './line-dot'
import { Words } from './words'

/** The chart's height, and the least a bar stands, so a quiet half hour still shows. */
const CHART = 60
const LEAST = 0.04

/**
 * The trains one way from the station, as a sign plate: how full they are now,
 * when that changes, and the whole day in small. The arrow points the way the
 * trains go, at that neighbour on the name board: left for the falling stop
 * numbers, right for the rising ones. Where the app has figures for the next
 * stop that way, the plate's heading opens it; where it has none, or the line
 * ends here, the arrow is faint.
 *
 * The plate says what is ahead only when it is worth saying (see `aheadLine`),
 * and is that much shorter when it does not.
 */
export function DirectionPlate({
  outlook,
  station,
  stations,
  slot,
  slots,
  opens,
  onOpen,
}: {
  outlook: Outlook
  station: Station
  stations: StationDirectory
  /** The half hour it is now, as an index into `slots`, or null outside service hours. */
  slot: number | null
  slots: readonly string[]
  opens: (station: Station) => boolean
  onOpen: (station: Station) => void
}) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const levels = levelColors(colors)
  const ends = stations.ends(outlook.line, station)
  // A branch or a fork is named by where its trains go. Otherwise the way is named by the end of the line, or on a circle by which way round.
  const toward = outlook.toward
    ? (outlook.loop ? s.routeLoop : s.routeToward)(stations.stopName(outlook.line, outlook.toward, lang))
    : ends
      ? s.routeToward(stations.stopName(outlook.line, outlook.heading === 'on' ? ends.on : ends.back, lang))
      : outlook.heading === 'on'
        ? s.routeInner
        : s.routeOuter
  // The strings write a direction in lower case, to sit inside a sentence. On a plate it stands alone.
  const way = toward.charAt(0).toUpperCase() + toward.slice(1)
  const verdict = outlook.band === null ? s.trainNone : s.verdicts[outlook.band]
  const ahead = aheadLine(s, outlook.ahead)
  const top = Math.max(1, outlook.worst)
  const onward = outlook.heading === 'on'
  const Arrow = onward ? ArrowRight : ArrowLeft
  const next = nextStop(outlook, station, stations, opens)
  const arrow = <Arrow size={22} strokeWidth={2.4} color={colors.plateForeground} opacity={next ? 1 : 0.35} />
  const heading = (
    <>
      {!onward && arrow}
      <LineDot line={outlook.line} />
      <Words style={[TYPE.plateLabel(lang), { flex: 1, color: colors.plateForeground }]}>{way}</Words>
      {onward && arrow}
    </>
  )
  const row = { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 22 } as const

  return (
    // For VoiceOver the plate is one thing, read as its way, its verdict and what is ahead, so no verdict is heard without its way.
    <View
      accessible
      // VoiceOver reads the plate as one thing, so its double tap is what opens the next stop.
      accessibilityHint={next?.name(lang)}
      onAccessibilityTap={next ? () => onOpen(next) : undefined}
      accessibilityLabel={plateLabel({ line: outlook.line.name(lang), way, verdict, ahead })}
      style={{ gap: 10, borderRadius: 6, backgroundColor: colors.plate, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 }}
    >
      {next ? (
        // The heading is 22 points tall. The press reaches 44, up to the plate's edge and down toward the verdict.
        <Pressable hitSlop={{ top: 14, bottom: 8, left: 16, right: 16 }} onPressIn={tick} onPress={() => onOpen(next)} style={({ pressed }) => [row, { opacity: pressed ? 0.6 : 1 }]}>
          {heading}
        </Pressable>
      ) : (
        <View style={row}>{heading}</View>
      )}
      {/* The dot stays level with the first line when the verdict wraps. */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 4 }}>
        {outlook.band !== null && <View style={{ width: 14, height: 14, borderRadius: 7, marginTop: lang === 'ko' ? 10 : 8, backgroundColor: levels[outlook.band] }} />}
        <Words style={[TYPE.verdict(lang), { flexShrink: 1, color: colors.plateForeground }]}>{verdict}</Words>
      </View>
      {ahead && <Words style={[TYPE.note(lang), { lineHeight: 20, color: colors.plateQuiet, fontVariant: ['tabular-nums'] }]}>{ahead}</Words>}

      {/* The day in half hours. Colour is how the train feels. What has passed is faded, and a white block on the track below marks the half hour it is now. */}
      <View accessibilityLabel={s.trainChart(toward)} style={{ marginTop: 6 }}>
        <View style={{ height: CHART, flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
          {outlook.values.map((value, index) => (
            <View
              key={index}
              style={{
                flex: 1,
                height: CHART * Math.max(LEAST, (value ?? 0) / top),
                borderTopLeftRadius: 1,
                borderTopRightRadius: 1,
                backgroundColor: value === null ? 'transparent' : levels[bandOf(value)],
                opacity: slot !== null && index < slot ? 0.32 : 1,
              }}
            />
          ))}
        </View>
        <View style={{ height: 5, backgroundColor: colors.plateRule }}>
          {slot !== null && <View style={{ position: 'absolute', top: 0, left: `${((slot + 0.5) / slots.length) * 100}%`, marginLeft: -6, width: 12, height: 5, backgroundColor: colors.now }} />}
        </View>
        <View style={{ marginTop: 6, flexDirection: 'row', justifyContent: 'space-between' }}>
          {[slots[0], '12:00', '18:00', slots[slots.length - 1]].map((time, index) => (
            <Words key={index} maxFontSizeMultiplier={1} style={[TYPE.tick(lang), { color: colors.plateTick }]}>
              {time}
            </Words>
          ))}
        </View>
      </View>
    </View>
  )
}
