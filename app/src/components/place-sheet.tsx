import { Share as ShareIcon, X } from 'lucide-react-native'
import { useEffect } from 'react'
import { Pressable, ScrollView, Share, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import type { Place } from '@shared/model/place'
import { isStale } from '@shared/reading-age'
import { formatPeople } from '@shared/strings'

import { tick } from '@/lib/haptics'
import { placeLink } from '@/lib/place-link'
import { useLanguage } from '@/lib/use-language'
import { useNow } from '@/lib/use-now'
import { levelColors } from '@/theme/colors'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { ForecastBars } from './forecast-bars'
import { ReadingStamp } from './reading-stamp'
import { WeekGrid } from './week-grid'
import { Words } from './words'

/**
 * One place, on the phone's own sheet, made as a sign. A strip in the card's colour, under a band in the
 * place's level colour, says where this is and how it is now. The dark sign under it gives the readings:
 * what the city expects next, and the place's usual week. The sheet is dragged down to close, and has a
 * close key too, at the corner. The key beside it shares the website's address for the place.
 */
export function PlaceSheet({ place, onClose }: { place: Place; onClose: () => void }) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const insets = useSafeAreaInsets()
  const now = useNow()
  // A tick as the sheet goes away, to match the one that opened it.
  useEffect(() => () => tick(), [])

  // A reading over an hour old is spoken of in the past tense.
  const stale = isStale(place.readAt, now)
  const peak = place.forecastPeak
  // The sheet names the place as its row did, by the short name, in both languages.
  const other = lang === 'ko' ? 'en' : 'ko'
  const quiet = [TYPE.note(lang), { color: colors.mutedForeground }]

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.plate }}>
      {/* The name and the two keys stay put while the rest scrolls. */}
      <View style={{ backgroundColor: colors.card, paddingBottom: 8 }}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 20, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: colors.border }} />
        </View>
        <View style={{ height: 12, backgroundColor: levelColors(colors)[place.level.rank] }} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, paddingTop: 8, paddingRight: 6, paddingLeft: 16 }}>
          <View style={{ flex: 1, gap: 6, paddingTop: 12 }}>
            <Words accessibilityRole="header" style={[TYPE.boardName(lang), { color: colors.cardForeground }]}>
              {place.name(lang)}
            </Words>
            <Words accessibilityLanguage={other} style={[TYPE.small(other), { lineHeight: 17, marginVertical: -2, color: colors.mutedForeground }]}>
              {place.name(other)}
            </Words>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={s.sharePlace}
            onPressIn={tick}
            // The phone's own share sheet, with the website's address for this place. It has "Copy" in it.
            onPress={() => void Share.share({ url: placeLink(place.code) }).catch(() => {})}
            style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
          >
            <ShareIcon size={20} strokeWidth={2} color={colors.cardForeground} />
          </Pressable>
          {/* No tick here: the sheet gives one as it goes. The two keys' squares touch, so the gap between them is taken back. */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={s.close}
            onPress={onClose}
            style={({ pressed }) => ({ width: 44, height: 44, marginLeft: -8, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
          >
            <X size={22} strokeWidth={2} color={colors.cardForeground} />
          </Pressable>
        </View>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
        <View style={{ backgroundColor: colors.card, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 20 }}>
          <Words style={[TYPE.placeHeadline(lang), { color: colors.cardForeground }]}>{(stale ? s.panelHeadlineStale : s.appPanelHeadline)[place.level.rank]}</Words>
          <View style={{ marginTop: 10 }}>
            <Words style={[quiet, { fontVariant: ['tabular-nums'] }]}>{s.aboutPeople(formatPeople(lang, place.people))}</Words>
            {/* Only once enough earlier days are on record to know what is usual. */}
            {place.usualStep !== null && <Words style={quiet}>{s.usualWords[place.usualStep]}</Words>}
            <ReadingStamp readAt={place.readAt} clock={place.clock} />
          </View>
        </View>
        {/* In the dark theme the strip is nearly the sign's own colour, so a rule parts them. */}
        <View style={{ borderTopWidth: 1, borderTopColor: colors.plateRule, paddingHorizontal: 16 }}>
          {place.forecast.length > 0 && (
            <View style={{ gap: 12, borderBottomWidth: 1, borderBottomColor: colors.plateRule, paddingTop: 18, paddingBottom: 16 }}>
              <View style={{ gap: 6 }}>
                <Words accessibilityRole="header" style={[TYPE.plateTitle(lang), { color: colors.plateForeground }]}>
                  {s.forecastTitle}
                </Words>
                {/* The forecast in words, as a train plate says what comes next. */}
                {peak && (
                  <Words style={[TYPE.note(lang), { lineHeight: 20, color: colors.plateQuiet, fontVariant: ['tabular-nums'] }]}>
                    {peak.throughout ? s.forecastThroughout(peak.level.rank) : s.forecastSpan(peak.level.rank, s.hour(peak.from), s.hour(peak.to))}
                  </Words>
                )}
              </View>
              <ForecastBars place={place} />
              {/* A tall green bar can stand beside a short red one, so the two are told apart in words. */}
              <Words style={[TYPE.small(lang), { color: colors.plateQuiet }]}>{s.forecastKey}</Words>
            </View>
          )}
          <View style={{ paddingTop: 18, paddingBottom: 16 }}>
            <WeekGrid place={place} />
          </View>
        </View>
      </ScrollView>
    </GestureHandlerRootView>
  )
}
