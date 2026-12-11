import { View } from 'react-native'

import type { Shape } from '@/lib/shape'
import { useLanguage } from '@/lib/use-language'
import { useTheme } from '@/theme/use-theme'

import { LINE_KEY } from './line-keys'
import { Bar, BoardOutline } from './outline'

/**
 * A direction plate in outline. It is drawn without the line about what is ahead, as most plates are
 * through most of the day. A plate that has the line is 30 points taller, so the plates under it move
 * down by that much when the figures arrive.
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
      {/* The chart and the track under it, then the room its four times take. */}
      <Bar width="100%" height={65} color={bar} style={{ marginTop: 6, borderRadius: 0 }} />
      <View style={{ marginTop: -4, height: 16 }} />
    </View>
  )
}

/** The Trains screen in outline: the name board, the note under it, a key for each line where there is more than one, and a plate for each direction. `shape` is what the station had last time. */
export function TrainOutline({ shape }: { shape: Shape }) {
  const { s } = useLanguage()
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={s.loading}>
      <BoardOutline spurs={shape.spurs} />
      {/* The note: one line. */}
      <View style={{ marginTop: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
        <Bar width={288} height={18} />
      </View>
      {/* A key for each line, where there is more than one. */}
      {shape.rows > 1 && (
        <View style={{ marginTop: 14, flexDirection: 'row', gap: 8 }}>
          {Array.from({ length: shape.rows }, (_, key) => (
            <Bar key={key} width="auto" height={LINE_KEY} style={{ flex: 1, borderRadius: 6 }} />
          ))}
        </View>
      )}
      <View style={{ marginTop: 12, gap: 12 }}>
        {Array.from({ length: shape.plates }, (_, plate) => (
          <PlateOutline key={plate} />
        ))}
      </View>
    </View>
  )
}
