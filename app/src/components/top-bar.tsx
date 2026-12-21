import { Pressable, Text, View } from 'react-native'

import { LANGUAGES } from '@shared/strings'

import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { FONTS } from '@/theme/fonts'
import { useTheme } from '@/theme/use-theme'

import { CrowdMark } from './crowd-mark'

/** The bar's height, and the room under it before the board. The outlines keep the same. */
export const TOP_BAR = 44
export const TOP_BAR_GAP = 14

/**
 * The head of both screens, as the website has it: the mark and the app's name, and the key that changes
 * the language. The app speaks two languages, so the key shows the one in use and a press goes to the other.
 * The website's header also has the theme and the code. The app follows the phone's theme and leaves the code out.
 */
export function TopBar() {
  const { colors } = useTheme()
  const { lang, s, setLang } = useLanguage()
  const current = LANGUAGES.find((language) => language.code === lang) ?? LANGUAGES[0]
  const other = LANGUAGES.find((language) => language.code !== lang) ?? LANGUAGES[0]
  return (
    <View style={{ height: TOP_BAR, marginBottom: TOP_BAR_GAP, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <View accessible accessibilityRole="header" accessibilityLabel={s.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <CrowdMark size={30} ground={colors.background} />
        <Text maxFontSizeMultiplier={1} numberOfLines={1} style={{ color: colors.foreground, fontFamily: lang === 'ko' ? FONTS.wordmarkKo : FONTS.wordmarkEn, fontSize: lang === 'ko' ? 19 : 15 }}>
          {s.title}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${s.language}: ${current.name}`}
        accessibilityHint={other.name}
        onPressIn={tick}
        onPress={() => setLang(other.code)}
        style={({ pressed }) => ({
          height: TOP_BAR,
          minWidth: 52,
          paddingHorizontal: 12,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 6,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.card,
          opacity: pressed ? 0.6 : 1,
        })}
      >
        {/* Overpass's letters sit a little high in their line, so they are set a point down. */}
        <Text maxFontSizeMultiplier={1} style={{ top: 1, color: colors.cardForeground, fontFamily: FONTS.sansExtra, fontSize: 13 }}>
          {current.short}
        </Text>
      </Pressable>
    </View>
  )
}
