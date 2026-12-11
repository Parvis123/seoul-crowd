import { TriangleAlert } from 'lucide-react-native'
import { View } from 'react-native'

import { useLanguage } from '@/lib/use-language'
import { FONTS } from '@/theme/fonts'
import { useTheme } from '@/theme/use-theme'

import { Words } from './words'

/** What a screen shows when its figures could not be fetched and the phone has no saved copy. The screen it sits in can be pulled down to try again. */
export function LoadFailed() {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const korean = lang === 'ko'
  return (
    <View
      accessible
      accessibilityRole="alert"
      style={{ marginTop: 40, flexDirection: 'row', gap: 12, borderRadius: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, padding: 16 }}
    >
      <TriangleAlert size={18} strokeWidth={2} color={colors.destructive} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, gap: 4 }}>
        <Words style={{ color: colors.destructive, fontFamily: korean ? FONTS.koreanSemi : FONTS.sansSemi, fontSize: 15, lineHeight: 20 }}>{s.loadFailedTitle}</Words>
        <Words style={{ color: colors.mutedForeground, fontFamily: korean ? FONTS.korean : FONTS.sans, fontSize: 14, lineHeight: 20 }}>{s.appLoadFailedBody}</Words>
      </View>
    </View>
  )
}
