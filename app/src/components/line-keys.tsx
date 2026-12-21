import { Pressable, View } from 'react-native'

import type { Line } from '@shared/model/line'

import type { BoardKey } from '@shared/view/board-keys'
import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { LineDot } from './line-dot'
import { Words } from './words'

/** A line's key is as tall as a press needs. The outline draws it the same. */
export const LINE_KEY = 44

/** How strong the edge of a key not chosen is on a dark board, as the last two figures of a hex colour. */
const FAINT = '59'

/** A key as the board draws it: its line, and for a branch what VoiceOver calls it. */
export type LineKey = BoardKey<Line> & { spoken: string }

/**
 * A key for each of a station's lines, on its board, and for a branch that leaves it. The station shows
 * one at a time: the chosen key is in the plates' ground, and the stops on the board and the plates under
 * it are that key's. A branch's key has its line's dot and the word for a branch: where it leads is on its plate.
 * A station on one line has one key, so every board is laid out alike and nothing moves between stations.
 */
export function LineKeys({ keys, chosen, onKey }: { keys: readonly LineKey[]; chosen: LineKey; onKey: (key: LineKey) => void }) {
  const { scheme, colors } = useTheme()
  const { lang, s } = useLanguage()
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
      {keys.map((key) => {
        const { line } = key
        const on = key.id === chosen.id
        return (
          <Pressable
            key={key.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={key.spoken}
            onPressIn={on ? undefined : tick}
            onPress={() => onKey(key)}
            style={({ pressed }) => ({
              flex: 1,
              // A lone key is the width of one of three, so it reads as the line's name, not as a bar to press.
              maxWidth: keys.length === 1 ? '31.5%' : undefined,
              height: LINE_KEY,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              borderRadius: 6,
              // The edge is in the line's own colour, like the ring round its stop number.
              borderWidth: 2,
              // On a dark board the plates' ground is close to the board's, so the keys not chosen have a fainter edge.
              borderColor: on || scheme === 'light' ? line.color : `${line.color}${FAINT}`,
              backgroundColor: on ? colors.plate : 'transparent',
              opacity: pressed && !on ? 0.6 : 1,
            })}
          >
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <LineDot line={line} />
            </View>
            <Words numberOfLines={1} maxFontSizeMultiplier={1.2} style={[TYPE.plateLabel(lang), { flexShrink: 1, color: on ? colors.plateForeground : colors.mutedForeground }]}>
              {key.toward === null ? line.name(lang) : s.branchKey}
            </Words>
          </Pressable>
        )
      })}
    </View>
  )
}
