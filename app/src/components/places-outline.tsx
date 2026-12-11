import { View } from 'react-native'

import { useLanguage } from '@/lib/use-language'
import { useTheme } from '@/theme/use-theme'

import { Bar } from './outline'

/** A list plate in outline: its title, its note and five rows. */
function ListOutline() {
  const { colors } = useTheme()
  const { lang } = useLanguage()
  return (
    <View style={{ borderRadius: 6, backgroundColor: colors.plate, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 }}>
      <View style={{ paddingBottom: 12 }}>
        <View style={{ height: lang === 'ko' ? 24 : 22, justifyContent: 'center' }}>
          <Bar width={128} height={18} color={colors.plateRule} />
        </View>
        <View style={{ marginTop: 4, height: 18, justifyContent: 'center' }}>
          <Bar width={224} height={12} color={colors.plateRule} />
        </View>
      </View>
      {Array.from({ length: 5 }, (_, row) => (
        <View key={row} style={{ height: 59, borderTopWidth: 1, borderTopColor: colors.plateRule, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 8 }}>
            <Bar width={128} height={14} color={colors.plateRule} />
            <Bar width={96} height={11} color={colors.plateRule} />
          </View>
          <Bar width={72} height={14} color={colors.plateRule} />
        </View>
      ))}
    </View>
  )
}

/** The Places screen in outline: the Seoul board with its four counts and its search, the reading's time, and the two lists. */
export function PlacesOutline() {
  const { colors } = useTheme()
  const { lang } = useLanguage()
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ overflow: 'hidden', borderRadius: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card }}>
        <Bar width="100%" height={12} style={{ borderRadius: 0 }} />
        <View style={{ alignItems: 'center', gap: 4, paddingTop: 18 }}>
          <View style={{ height: 30, justifyContent: 'center' }}>
            <Bar width={96} height={24} />
          </View>
          <Bar width={32} height={13} />
        </View>
        {/* In English "Slightly crowded" takes two lines, so the counts are a line taller. */}
        <View style={{ flexDirection: 'row', paddingHorizontal: 6, paddingTop: 10, paddingBottom: 8, height: (lang === 'ko' ? 59 : 74) + 18 }}>
          {Array.from({ length: 4 }, (_, key) => (
            <View key={key} style={{ flex: 1, gap: 8, paddingHorizontal: 10, paddingTop: 10 }}>
              <Bar width={44} height={20} />
              <Bar width={52} height={11} />
            </View>
          ))}
        </View>
        <View style={{ height: 55, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: colors.border }}>
          <Bar width={20} height={20} />
          <Bar width={144} height={16} />
        </View>
      </View>
      <View style={{ marginTop: 20, height: 22, alignItems: 'center', justifyContent: 'center' }}>
        <Bar width={256} height={16} />
      </View>
      <View style={{ marginTop: 20, gap: 12 }}>
        <ListOutline />
        <ListOutline />
      </View>
    </View>
  )
}
