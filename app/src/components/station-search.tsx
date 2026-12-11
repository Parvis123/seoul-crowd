import { Search, X } from 'lucide-react-native'
import { type ComponentRef, type ReactNode, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Pressable, TextInput, View } from 'react-native'

import type { TrainCrowding } from '@shared/model/crowding'
import type { Station, StationDirectory } from '@shared/model/station'

import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { FONTS } from '@/theme/fonts'
import { useTheme } from '@/theme/use-theme'

import { LineDot } from './line-dot'
import { LARGEST, Words } from './words'

/** How tall the search's row is, for the screen that scrolls it into place. */
export const SEARCH_ROW = 54

/**
 * The way to any other station, in two parts that belong to a station's name board. `foot` is the
 * board's last row: the search. `sign` is what the search finds, on a dark sign that hangs under the
 * board, so it covers nothing. While it shows, `joined` is true and the board's foot is square.
 * `end` is what sits at the end of the row while nothing is typed.
 */
export function useStationSearch({
  stations,
  crowding,
  onChoose,
  onFocus,
  end,
}: {
  stations: StationDirectory | null
  crowding: TrainCrowding | null
  onChoose: (station: Station) => void
  /** The field has been touched and the keyboard is on its way up. */
  onFocus?: () => void
  end?: ReactNode
}) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const [text, setText] = useState('')
  const input = useRef<ComponentRef<typeof TextInput>>(null)

  // Only stations with train figures can be opened, so only those are found.
  const searched = stations !== null && crowding !== null && text.trim() !== ''
  const matches = searched ? stations.search(text, { among: (station) => crowding.covers(station) }) : []

  // What the search found, said to VoiceOver each time it changes.
  const found = searched ? (matches.length ? s.pickFound(matches.length) : s.pickNone) : ''
  useEffect(() => {
    if (found) AccessibilityInfo.announceForAccessibility(found)
  }, [found])

  const choose = (next: Station) => {
    tick()
    setText('')
    input.current?.blur() // puts the keyboard away, so the answer is not hidden behind it
    onChoose(next)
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
          end
        )}
      </View>
    </View>
  )

  const sign = searched && (
    <View style={{ borderBottomLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: colors.plate, overflow: 'hidden' }}>
      {matches.length === 0 ? (
        <Words style={{ paddingVertical: 32, paddingHorizontal: 16, textAlign: 'center', color: colors.plateQuiet, fontFamily: lang === 'ko' ? FONTS.korean : FONTS.sans, fontSize: 14, lineHeight: 20 }}>
          {s.pickNone}
        </Words>
      ) : (
        matches.map((each, index) => (
          <Pressable
            key={each.key}
            accessibilityRole="button"
            accessibilityLabel={[each.name(lang), ...each.lines.map((line) => line.name(lang))].join(', ')}
            onPress={() => choose(each)}
            // A row lights the moment it is touched. Its ground runs to the sign's edges.
            style={({ pressed }) => ({ paddingHorizontal: 16, backgroundColor: pressed ? 'rgba(255,255,255,0.1)' : 'transparent' })}
          >
            {/* The rule between rows stops short of the sign's edges. */}
            <View
              style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderTopWidth: 1, borderTopColor: index === 0 ? 'transparent' : colors.plateRule }}
            >
              <Words numberOfLines={1} style={{ flexShrink: 1, color: colors.plateForeground, fontFamily: lang === 'ko' ? FONTS.koreanSemi : FONTS.sansSemi, fontSize: 16, lineHeight: 22 }}>
                {each.name(lang)}
              </Words>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', gap: 6 }}>
                {each.lines.map((line) => (
                  <LineDot key={line.id} line={line} size={20} />
                ))}
              </View>
            </View>
          </Pressable>
        ))
      )}
    </View>
  )

  return { foot, sign, joined: searched }
}
