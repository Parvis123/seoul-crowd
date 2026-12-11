import { View } from 'react-native'

import type { Place } from '@shared/model/place'
import { formatPeople } from '@shared/strings'

import { useLanguage } from '@/lib/use-language'
import { levelColors } from '@/theme/colors'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { Words } from './words'

const CHART = 88

/**
 * The city's forecast for a place: one bar an hour, as tall as the people expected and coloured by crowd
 * level, with every third hour named. The bars are not buttons: a phone has no hover, and the sentence
 * above them says the forecast. VoiceOver reads each bar's hour, level and people.
 */
export function ForecastBars({ place }: { place: Place }) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const tones = levelColors(colors)
  const top = Math.max(1, ...place.forecast.map((hour) => hour.people))
  return (
    <View>
      <View style={{ height: CHART, flexDirection: 'row', alignItems: 'flex-end', gap: 4, borderBottomWidth: 1, borderBottomColor: colors.plateRule }}>
        {place.forecast.map((hour) => (
          <View
            key={hour.time}
            accessible
            accessibilityLabel={s.forecastColumn(s.hour(hour.hour), s.levels[hour.level.korean] ?? hour.level.korean, formatPeople(lang, hour.people))}
            style={{ flex: 1, height: CHART, justifyContent: 'flex-end' }}
          >
            <View style={{ height: Math.max(1.5, (hour.people / top) * CHART), borderTopLeftRadius: 2, borderTopRightRadius: 2, backgroundColor: tones[hour.level.rank] }} />
          </View>
        ))}
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ marginTop: 6, flexDirection: 'row', gap: 4 }}>
        {place.forecast.map((hour, index) => (
          // A name is wider than its bar, so it is let out past it.
          <View key={hour.time} style={{ flex: 1, height: 15 }}>
            {index % 3 === 0 && (
              <Words numberOfLines={1} maxFontSizeMultiplier={1} style={[TYPE.tick(lang), { position: 'absolute', left: 0, width: 60, lineHeight: 15, color: colors.plateQuiet }]}>
                {s.hour(hour.hour)}
              </Words>
            )}
          </View>
        ))}
      </View>
    </View>
  )
}
