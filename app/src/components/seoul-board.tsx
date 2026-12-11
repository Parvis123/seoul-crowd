import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'

import type { CrowdLevel, PlaceDirectory } from '@shared/model/place'

import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { levelColors } from '@/theme/colors'
import { FONTS } from '@/theme/fonts'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { Words } from './words'

/**
 * The Places screen's name board. Where a station's board has a band in its lines' colours, this one has
 * every place by crowd level, crowded first, each part as wide as its count. Under the name are the four
 * counts, which are the key to the band's colours. Each count is also a key: pressing it asks for the
 * places at that level, and the one pressed is underlined while the rest of the band fades. `foot` is the
 * way to any other place. With `joined`, a sign hangs straight under the board, so its foot is square.
 */
export function SeoulBoard({
  places,
  picked = null,
  onPick,
  joined = false,
  foot,
}: {
  places: PlaceDirectory
  /** The level whose count is pressed. */
  picked?: CrowdLevel | null
  onPick: (level: CrowdLevel) => void
  joined?: boolean
  foot?: ReactNode
}) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const other = lang === 'en' ? 'ko' : 'en'
  const tones = levelColors(colors)
  // Crowded first, so the part worth reading sits at the start of the line.
  const counts = places.levelCounts().reverse()

  return (
    <View
      style={[
        { overflow: 'hidden', borderRadius: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
        joined && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottomWidth: 0 },
      ]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 12, flexDirection: 'row', gap: 2 }}>
        {counts.map(({ level, count }) => count > 0 && <View key={level.rank} style={{ flexGrow: count, flexBasis: 0, minWidth: 6, backgroundColor: tones[level.rank], opacity: picked && picked !== level ? 0.28 : 1 }} />)}
      </View>
      <View style={{ alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingTop: 18 }}>
        <Words accessibilityRole="header" style={[TYPE.boardName(lang), { color: colors.cardForeground, textAlign: 'center' }]}>
          {s.city}
        </Words>
        <Words accessibilityLanguage={other} style={[TYPE.small(other), { lineHeight: 17, marginVertical: -2, color: colors.mutedForeground, textAlign: 'center' }]}>
          {s.cityOther}
        </Words>
      </View>
      <View style={{ flexDirection: 'row', paddingHorizontal: 6, paddingTop: 10, paddingBottom: 8 }}>
        {counts.map(({ level, count }) => {
          const name = s.levels[level.korean] ?? level.korean
          const on = picked === level
          return (
            // A level nowhere is at has nothing to list, so its count is not a key.
            <Pressable
              key={level.rank}
              disabled={count === 0}
              accessibilityRole="button"
              accessibilityLabel={`${count}, ${name}`}
              accessibilityState={{ selected: on, disabled: count === 0 }}
              onPressIn={tick}
              onPress={() => onPick(level)}
              style={({ pressed }) => ({ flex: 1, gap: 4, marginHorizontal: 4, paddingHorizontal: 6, paddingTop: 8, paddingBottom: 5, borderBottomWidth: 3, borderBottomColor: on ? colors.foreground : colors.border, opacity: pressed ? 0.75 : 1 })}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: tones[level.rank] }} />
                <Words maxFontSizeMultiplier={1} style={{ color: colors.cardForeground, fontFamily: FONTS.sansBold, fontSize: 24, lineHeight: 29, marginVertical: -2.5, fontVariant: ['tabular-nums'] }}>
                  {count}
                </Words>
              </View>
              <Words maxFontSizeMultiplier={1} style={[TYPE.tick(lang), { lineHeight: 15, color: colors.mutedForeground, fontVariant: undefined }]}>
                {name}
              </Words>
            </Pressable>
          )
        })}
      </View>
      {foot}
    </View>
  )
}
