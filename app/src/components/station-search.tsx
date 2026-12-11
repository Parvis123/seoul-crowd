import * as Location from 'expo-location'
import { LocateFixed, Search, X } from 'lucide-react-native'
import { type ComponentRef, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Alert, Pressable, TextInput, View } from 'react-native'

import type { TrainCrowding } from '@shared/model/crowding'
import type { Station, StationDirectory } from '@shared/model/station'

import { fail, succeed, tick } from '@/lib/haptics'
import { nearEnough, nearestStation } from '@/lib/nearest'
import { useLanguage } from '@/lib/use-language'
import { FONTS } from '@/theme/fonts'
import { useTheme } from '@/theme/use-theme'

import { LineDot } from './line-dot'
import { LARGEST, Words } from './words'

/** How tall the search's row is, for the screen that scrolls it into place. */
export const SEARCH_ROW = 54

/** How old a fix may be and still be used, and how long to wait for a new one. */
const RECENT_MS = 60_000
const GIVE_UP_MS = 10_000

/** Where the phone is, or null when it cannot say in time. A fix under a minute old will do. */
async function whereAmI(): Promise<{ lat: number; lng: number } | null> {
  const recent = await Location.getLastKnownPositionAsync({ maxAge: RECENT_MS, requiredAccuracy: 1000 })
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<null>((resolve) => (timer = setTimeout(() => resolve(null), GIVE_UP_MS)))
  try {
    const fix = recent ?? (await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), late]))
    // An approximate place, kilometres wide, would pick a station by guesswork. Better to say it could not tell.
    return fix && nearEnough(fix.coords.accuracy) ? { lat: fix.coords.latitude, lng: fix.coords.longitude } : null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * The way to any other station, in two parts that belong to a station's name board. `foot` is the
 * board's last row: the search. `sign` is what the search finds, in the board's own colours, hanging under the
 * board, so it covers nothing. While it shows, `joined` is true and the board's foot is square.
 * With nothing typed, the end of the row is the key that finds the nearest station.
 */
export function useStationSearch({
  stations,
  crowding,
  onChoose,
  onFocus,
}: {
  stations: StationDirectory | null
  crowding: TrainCrowding | null
  onChoose: (station: Station) => void
  /** The field has been touched and the keyboard is on its way up. */
  onFocus?: () => void
}) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const [text, setText] = useState('')
  const [locating, setLocating] = useState(false)
  const input = useRef<ComponentRef<typeof TextInput>>(null)

  // Only stations with train figures can be opened, so only those are found.
  const searched = stations !== null && crowding !== null && text.trim() !== ''
  const matches = searched ? stations.search(text, { among: (station) => crowding.covers(station) }) : []

  // What the search found, said to VoiceOver each time it changes.
  const found = searched ? (matches.length ? s.pickFound(matches.length) : s.pickNone) : ''
  useEffect(() => {
    if (found) AccessibilityInfo.announceForAccessibility(found)
  }, [found])

  const choose = (next: Station, felt = tick) => {
    felt()
    setText('')
    input.current?.blur() // puts the keyboard away, so the answer is not hidden behind it
    onChoose(next)
  }

  // What went wrong is said in the phone's own alert. The app has no other place for a passing message.
  // The title says what happened, not the name of the button that was pressed.
  const sorry = ([title, message]: [string, string]) => {
    fail()
    Alert.alert(title, message)
  }

  const nearest = async () => {
    // A second press while the first is still looking would only ask twice.
    if (!crowding || locating) return
    setLocating(true)
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync()
      if (!granted) return sorry(s.appNearDenied)
      const here = await whereAmI()
      if (!here) return sorry(s.appNearFailed)
      const closest = nearestStation(here, crowding.stations)
      if (closest) choose(closest, succeed)
      else sorry(s.appNearFar)
    } catch {
      sorry(s.appNearFailed)
    } finally {
      setLocating(false)
    }
  }

  const foot = (
    <View style={{ marginTop: 10, height: SEARCH_ROW + 1, borderTopWidth: 1, borderTopColor: colors.border, justifyContent: 'center' }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: 14 }}>
        <Search size={20} strokeWidth={2} color={colors.cardForeground} />
      </View>
      <TextInput
        ref={input}
        value={text}
        onChangeText={setText}
        onFocus={onFocus}
        onSubmitEditing={() => matches[0] && choose(matches[0])}
        // With nothing found the return key leaves the keyboard up, so the name can be put right.
        submitBehavior="submit"
        placeholder={s.pickSearch}
        placeholderTextColor={colors.mutedForeground}
        accessibilityLabel={s.pickSearch}
        autoCorrect={false}
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        returnKeyType="search"
        maxFontSizeMultiplier={LARGEST}
        selectionColor={colors.cardForeground}
        style={{ height: SEARCH_ROW, paddingLeft: 44, paddingRight: 56, color: colors.cardForeground, fontFamily: lang === 'ko' ? FONTS.korean : FONTS.sans, fontSize: 16 }}
      />
      <View style={{ position: 'absolute', right: 5 }}>
        {text ? (
          // Clears, and keeps the keyboard up for the next try.
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={s.placeSearchClear}
            onPressIn={tick}
            onPress={() => {
              setText('')
              input.current?.focus()
            }}
            style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.5 : 1 })}
          >
            <X size={20} strokeWidth={2} color={colors.cardForeground} />
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={s.pickNearest}
            accessibilityState={{ busy: locating, disabled: !crowding }}
            disabled={!crowding}
            onPressIn={tick}
            onPress={nearest}
            style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: locating || pressed ? 0.5 : 1 })}
          >
            <LocateFixed size={20} strokeWidth={2} color={colors.cardForeground} />
          </Pressable>
        )}
      </View>
    </View>
  )

  const sign = searched && (
    <View style={{ borderBottomLeftRadius: 6, borderBottomRightRadius: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, overflow: 'hidden' }}>
      {matches.length === 0 ? (
        <Words style={{ paddingVertical: 32, paddingHorizontal: 16, textAlign: 'center', color: colors.mutedForeground, fontFamily: lang === 'ko' ? FONTS.korean : FONTS.sans, fontSize: 14, lineHeight: 20 }}>
          {s.pickNone}
        </Words>
      ) : (
        matches.map((each, index) => {
          // Only the lines the app has figures for: a mark here promises a plate on the station's screen.
          const lines = crowding?.covered(each) ?? []
          return (
          <Pressable
            key={each.key}
            accessibilityRole="button"
            accessibilityLabel={[each.name(lang), ...lines.map((line) => line.name(lang))].join(', ')}
            onPress={() => choose(each)}
            // A row lights the moment it is touched. Its ground runs to the sign's edges.
            style={({ pressed }) => ({ paddingHorizontal: 16, backgroundColor: pressed ? colors.border : 'transparent' })}
          >
            {/* The rule between rows stops short of the sign's edges. */}
            <View
              style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderTopWidth: 1, borderTopColor: index === 0 ? 'transparent' : colors.border }}
            >
              <Words numberOfLines={1} style={{ flexShrink: 1, color: colors.cardForeground, fontFamily: lang === 'ko' ? FONTS.koreanSemi : FONTS.sansSemi, fontSize: 16, lineHeight: 22 }}>
                {each.name(lang)}
              </Words>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', gap: 6 }}>
                {lines.map((line) => (
                  <LineDot key={line.id} line={line} size={20} />
                ))}
              </View>
            </View>
          </Pressable>
          )
        })
      )}
    </View>
  )

  return { foot, sign, joined: searched }
}
