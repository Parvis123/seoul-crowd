import { View } from 'react-native'

import { useLanguage } from '@/lib/use-language'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import type { Screen } from './foot-switch'
import { Words } from './words'

/** The foot of a screen: where that screen's own numbers come from. In the app it is the sentence alone. */
export function About({ screen }: { screen: Screen }) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  return (
    <View style={{ marginTop: 28, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16 }}>
      <Words style={[TYPE.small(lang), { lineHeight: 19, color: colors.mutedForeground }]}>{screen === 'trains' ? s.appAboutTrains : s.aboutPlaces}</Words>
    </View>
  )
}
