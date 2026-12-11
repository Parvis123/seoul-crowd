import { View } from 'react-native'

import type { Shape } from '@/lib/shape'
import { useLanguage } from '@/lib/use-language'
import { useTheme } from '@/theme/use-theme'

import { Bar, BoardOutline } from './outline'

/**
 * A direction plate in outline: its way, its verdict, the line about what is ahead, and the chart.
 * Every plate is this height.
 */
function PlateOutline() {
  const { colors } = useTheme()
  const { lang } = useLanguage()
  const bar = colors.plateRule
  return (
    <View style={{ gap: 10, borderRadius: 6, backgroundColor: colors.plate, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 }}>
      <View style={{ height: 22, justifyContent: 'center' }}>
        <Bar width={176} height={16} color={bar} />
      </View>
      <View style={{ marginTop: 4, height: lang === 'ko' ? 34 : 30, justifyContent: 'center' }}>
        <Bar width={192} height={lang === 'ko' ? 28 : 24} color={bar} />
      </View>
      <View style={{ height: 20, justifyContent: 'center' }}>
        <Bar width={224} height={14} color={bar} />
      </View>
      {/* The chart and the track under it, then the room its four times take. */}
      <Bar width="100%" height={101} color={bar} style={{ marginTop: 6, borderRadius: 0 }} />
      <View style={{ marginTop: -4, height: 16 }} />
    </View>
  )
}

/** The Trains screen in outline: the name board, the note under it and a plate for each direction. `shape` is what the station had last time. */
export function TrainOutline({ shape }: { shape: Shape }) {
  const { s } = useLanguage()
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={s.loading}>
      <BoardOutline rows={shape.rows} spurs={shape.spurs} />
      {/* The note: one line. */}
      <View style={{ marginTop: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
        <Bar width={288} height={18} />
      </View>
      {/* The hint under it: one small line. */}
      <View style={{ marginTop: 4, height: 17, alignItems: 'center', justifyContent: 'center' }}>
        <Bar width={240} height={12} />
      </View>
      <View style={{ marginTop: 12, gap: 12 }}>
        {Array.from({ length: shape.plates }, (_, plate) => (
          <PlateOutline key={plate} />
        ))}
      </View>
    </View>
  )
}
