import { View } from 'react-native'

import { CrowdLevel } from '@shared/model/place'

import { useLanguage } from '@/lib/use-language'
import { levelColors } from '@/theme/colors'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { Words } from './words'

/** The key to the four crowd-level colours on a sign: a dot and the level's name for each, most crowded first. */
export function LevelKey() {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const tones = levelColors(colors)
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 8, rowGap: 4 }}>
      {[...CrowdLevel.all].reverse().map((level) => (
        <View key={level.rank} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tones[level.rank] }} />
          <Words maxFontSizeMultiplier={1} style={[TYPE.tick(lang), { lineHeight: 15, color: colors.plateQuiet, fontVariant: undefined }]}>
            {s.levels[level.korean] ?? level.korean}
          </Words>
        </View>
      ))}
    </View>
  )
}
