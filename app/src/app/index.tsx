import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { seoulTime } from '@shared/model/seoul-time'
import { LANGUAGES, formatPeople } from '@shared/strings'

import { useCrowding, usePlaces } from '@/api/queries'
import { useHomeStation } from '@/lib/home'
import { useLanguage } from '@/lib/use-language'
import { levelColors } from '@/theme/colors'
import { FONTS } from '@/theme/fonts'
import { useTheme } from '@/theme/use-theme'

// A proof screen, not a design. It shows that the shared model, the strings, the fonts, the colours,
// the phone's storage and the figures all reach a phone. It is thrown away when the real screens are built.

export default function Proof() {
  const { colors } = useTheme()
  const { lang, setLang, s } = useLanguage()
  const places = usePlaces()
  const { crowding, isError: trainsFailed } = useCrowding()
  const home = useHomeStation()

  const now = seoulTime()
  const korean = lang === 'ko'
  const text = { color: colors.foreground, fontFamily: korean ? FONTS.korean : FONTS.sans, fontSize: 17 }
  const other = LANGUAGES.find((language) => language.code !== lang)!
  const busiest = crowding?.stations[0]

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <Text style={{ color: colors.foreground, fontFamily: korean ? FONTS.wordmarkKo : FONTS.wordmarkEn, fontSize: 32 }}>{s.title}</Text>

        <Text style={text}>
          {s.days[now.day]} {now.clock}
        </Text>

        {places.isError || trainsFailed ? (
          <Text style={{ ...text, fontFamily: korean ? FONTS.displayKo : FONTS.displayEn, fontSize: 24 }}>{s.loadFailedTitle}</Text>
        ) : (
          <>
            <Text style={{ ...text, fontFamily: korean ? FONTS.displayKo : FONTS.displayEn, fontSize: 24 }}>{busiest?.name(lang) ?? '…'}</Text>
            <Text style={text}>{places.data ? String(places.data.places.length) : '…'}</Text>
          </>
        )}

        <Text style={text}>{formatPeople(lang, 4321)}</Text>
        <Text style={{ ...text, color: colors.mutedForeground }}>{home ?? '—'}</Text>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          {levelColors(colors).map((color) => (
            <View key={color} style={{ width: 40, height: 40, backgroundColor: color }} />
          ))}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${s.language}: ${other.name}`}
          onPress={() => setLang(other.code)}
          style={{ alignSelf: 'flex-start', paddingVertical: 12, paddingHorizontal: 16, backgroundColor: colors.plate }}
        >
          <Text style={{ color: colors.plateForeground, fontFamily: FONTS.sansBold, fontSize: 17 }}>{other.short}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}
