import { ChevronRight } from 'lucide-react-native'
import { Pressable, View } from 'react-native'

import type { Place } from '@shared/model/place'
import { formatPeople } from '@shared/strings'

import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { levelColors } from '@/theme/colors'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { Words } from './words'

/**
 * A place as a row on a sign: its name and how many people are there, its crowd level, and a chevron to
 * say the row opens the place. With `byPeople` the row is in a list ranked by headcount, so it ends in the
 * number and the level sits under the name: a row ends in what its list goes by. The rule above a row
 * belongs to the list it is in.
 */
export function PlaceRow({ place, onOpen, byPeople = false }: { place: Place; onOpen: (place: Place) => void; byPeople?: boolean }) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const tone = levelColors(colors)[place.level.rank]
  const people = formatPeople(lang, place.people)
  const level = s.levels[place.level.korean] ?? place.level.korean
  const quiet = [TYPE.small(lang), { color: colors.plateQuiet }]
  return (
    <Pressable
      accessibilityRole="button"
      // VoiceOver hears every row the same way, whichever list it is in.
      accessibilityLabel={`${place.name(lang)}, ${s.aboutPeople(people)}, ${level}`}
      onPressIn={tick}
      onPress={() => onOpen(place)}
      style={({ pressed }) => ({ minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 9, opacity: pressed ? 0.6 : 1 })}
    >
      <View style={{ flexShrink: 1, gap: 2 }}>
        <Words numberOfLines={2} style={[TYPE.rowName(lang), { color: colors.plateForeground }]}>
          {place.name(lang)}
        </Words>
        {byPeople ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tone }} />
            <Words style={quiet}>{level}</Words>
          </View>
        ) : (
          <Words style={[quiet, { fontVariant: ['tabular-nums'] }]}>{s.aboutPeople(people)}</Words>
        )}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {!byPeople && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: tone }} />}
        <Words style={[TYPE.rowEnd(lang), { color: colors.plateForeground }, byPeople && { fontSize: 15, lineHeight: 21, fontVariant: ['tabular-nums'] }]}>{byPeople ? people : level}</Words>
        <ChevronRight size={16} strokeWidth={2.4} color={colors.plateQuiet} style={{ marginRight: -4 }} />
      </View>
    </Pressable>
  )
}
