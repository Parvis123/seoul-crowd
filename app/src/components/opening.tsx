import { Text, View } from 'react-native'

import { useLanguage } from '@/lib/use-language'
import { FONTS } from '@/theme/fonts'
import { useTheme } from '@/theme/use-theme'

import { CrowdMark } from './crowd-mark'

const MARK = 104

/**
 * The opening screen: the crowd over the app's name, on the wall colour. It shows while the first
 * figures load. The mark sits at the middle of the screen, exactly where the phone's own launch image
 * draws it, so nothing jumps when one gives way to the other. The name hangs under it.
 */
export function Opening() {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
      <View>
        <CrowdMark size={MARK} ground={colors.background} moving />
        <Text
          maxFontSizeMultiplier={1}
          accessibilityRole="header"
          numberOfLines={1}
          style={{
            position: 'absolute',
            top: '100%',
            left: -100,
            right: -100,
            marginTop: 22,
            textAlign: 'center',
            color: colors.foreground,
            fontFamily: lang === 'ko' ? FONTS.wordmarkKo : FONTS.wordmarkEn,
            fontSize: 26,
          }}
        >
          {s.title}
        </Text>
      </View>
    </View>
  )
}
