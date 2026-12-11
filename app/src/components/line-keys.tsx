import { Pressable, View } from 'react-native'

import type { Line } from '@shared/model/line'

import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { LineDot } from './line-dot'
import { Words } from './words'

/** A line's key is as tall as a press needs. The outline draws it the same. */
export const LINE_KEY = 44

/**
 * A key for each line of a station on more than one. The station shows one line at a time: the chosen
 * key is in the plates' ground, and the plates under the keys and the stops on the board are that line's.
 * The keys sit over the plates, not on the board, so nothing above them moves from station to station.
 */
export function LineKeys({ lines, line: chosen, onLine }: { lines: readonly Line[]; line: Line; onLine: (line: Line) => void }) {
  const { colors } = useTheme()
  const { lang } = useLanguage()
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 8 }}>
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
  )
}
