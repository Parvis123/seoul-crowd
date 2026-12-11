import { ChevronRight, Search, X } from 'lucide-react-native'
import { type ComponentRef, type ReactNode, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Pressable, TextInput, View, useWindowDimensions } from 'react-native'

import type { CrowdLevel, Place, PlaceDirectory } from '@shared/model/place'

import { tick } from '@/lib/haptics'
import { type Listing, placeListing } from '@/lib/place-listing'
import { useLanguage } from '@/lib/use-language'
import { FONTS } from '@/theme/fonts'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { PlaceRow } from './place-row'
import { LARGEST, Words } from './words'

/** The search row's height, without the rule above it. */
export const PLACE_SEARCH_ROW = 54

/**
 * The way to any place, in two parts that the Places screen sets apart: `foot` is the search at the foot
 * of the Seoul board, and `sign` is the dark sign that hangs under the board with what was found, every
 * place, or the places at a pressed count. `picked` and `pick` are for the board's counts. Unlike the
 * site's, the sign has no pages: a list on a phone scrolls.
 */
export function usePlaceSearch({ places, onOpen, onFocus }: { places: PlaceDirectory | null; onOpen: (place: Place) => void; onFocus?: () => void }): {
  foot: ReactNode
  sign: ReactNode
  joined: boolean
  picked: CrowdLevel | null
  pick: (level: CrowdLevel) => void
} {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const { width } = useWindowDimensions()
  const [text, setText] = useState('')
  const [listing, setListing] = useState<Listing>(null)
  const input = useRef<ComponentRef<typeof TextInput>>(null)

  const { listed, picked, ranked } = places ? placeListing(places, text, listing) : { listed: false, picked: null, ranked: [] }
  const all = listing === 'all'
  const count = places?.places.length ?? 0

  // What the sign holds, said to VoiceOver each time it changes.
  const holds = listed ? (ranked.length > 0 ? s.placeCount(ranked.length) : s.placeNone) : ''
  useEffect(() => {
    if (holds) AccessibilityInfo.announceForAccessibility(holds)
  }, [holds])

  // A count pressed twice lets go. Pressing one clears the search, which would otherwise keep the sign.
  const pick = (level: CrowdLevel) => {
    setListing(picked === level ? null : level.rank)
    setText('')
  }

  const key = { position: 'absolute', right: 5, height: 44, alignItems: 'center', justifyContent: 'center' } as const
  const foot = (
    <View style={{ height: PLACE_SEARCH_ROW + 1, borderTopWidth: 1, borderTopColor: colors.border, justifyContent: 'center' }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: 14 }}>
        <Search size={20} strokeWidth={2} color={colors.cardForeground} />
      </View>
      <TextInput
        ref={input}
        value={text}
        onChangeText={(next) => {
          setText(next)
          // Typing lets go of a pressed count. The full list, if open, is still there when the search is cleared.
          if (next.trim() !== '' && !all) setListing(null)
        }}
        onFocus={onFocus}
        placeholder={s.placeSearch}
        placeholderTextColor={colors.mutedForeground}
        accessibilityLabel={s.placeSearch}
        autoCorrect={false}
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        returnKeyType="search"
        maxFontSizeMultiplier={LARGEST}
        style={{ height: PLACE_SEARCH_ROW, paddingLeft: 44, paddingRight: text ? 56 : 112, color: colors.cardForeground, fontFamily: lang === 'ko' ? FONTS.korean : FONTS.sans, fontSize: 16 }}
      />
      {text ? (
        // With something typed the list is the search's, so the way to every place gives its spot to the way back.
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={s.placeSearchClear}
          onPressIn={tick}
          onPress={() => {
            setText('')
            input.current?.focus()
          }}
          style={({ pressed }) => [key, { width: 44, opacity: pressed ? 0.6 : 1 }]}
        >
          <X size={20} strokeWidth={2} color={colors.cardForeground} />
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          // The narrowest phones show the label without its noun. VoiceOver gets it whole.
          accessibilityLabel={s.allPlaces(count)}
          accessibilityState={{ expanded: all }}
          onPressIn={tick}
          onPress={() => setListing(all ? null : 'all')}
          style={({ pressed }) => [key, { flexDirection: 'row', gap: 2, paddingLeft: 10, paddingRight: 6, opacity: pressed ? 0.6 : 1 }]}
        >
          <Words maxFontSizeMultiplier={1} style={[TYPE.rowEnd(lang), { color: colors.cardForeground }]}>
            {width < 380 ? s.allPlacesShort(count) : s.allPlaces(count)}
          </Words>
          <ChevronRight size={16} strokeWidth={2.4} color={colors.cardForeground} style={{ transform: [{ rotate: all ? '90deg' : '0deg' }] }} />
        </Pressable>
      )}
    </View>
  )

  const sign = listed ? (
    <View style={{ borderBottomLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: colors.plate, paddingHorizontal: 16 }}>
      {ranked.length === 0 ? (
        // A search that finds nothing says so in a line of its own.
        <Words style={[TYPE.small(lang), { paddingVertical: 32, fontSize: 14, lineHeight: 20, color: colors.plateQuiet, textAlign: 'center' }]}>{s.placeNone}</Words>
      ) : (
        <>
          {ranked.map((place, index) => (
            <View key={place.code} style={index > 0 && { borderTopWidth: 1, borderTopColor: colors.plateRule }}>
              <PlaceRow place={place} onOpen={onOpen} />
            </View>
          ))}
          <View style={{ minHeight: 48, justifyContent: 'center', borderTopWidth: 1, borderTopColor: colors.plateRule }}>
            <Words style={[TYPE.small(lang), { color: colors.plateQuiet, fontVariant: ['tabular-nums'] }]}>{s.placeCount(ranked.length)}</Words>
          </View>
        </>
      )}
    </View>
  ) : null

  return { foot, sign, joined: listed, picked, pick }
}
