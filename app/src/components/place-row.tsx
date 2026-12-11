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
 * A place as a row on a sign: its name, a dot in the colour of its crowd level beside how many people are
 * there, and a chevron to say the row opens the place. The level is not spelt out: in a list of the most
 * crowded places it would be the same word on every row. VoiceOver still hears it. With `byPeople` the row
 * is in a list ranked by headcount, so it ends in the number and the level's name sits under the place's.
 * The rule above a row belongs to the list it is in.
 */
export function PlaceRow({ place, onOpen, byPeople = false, onBoard = false }: { place: Place; onOpen: (place: Place) => void; byPeople?: boolean; onBoard?: boolean }) {
  const { colors } = useTheme()
  const { lang, s } = useLanguage()
  const tone = levelColors(colors)[place.level.rank]
  const people = formatPeople(lang, place.people)
  const level = s.levels[place.level.korean] ?? place.level.korean
  // A row in the search's list sits on the board's ground, not on a dark plate.
  const ink = onBoard ? colors.cardForeground : colors.plateForeground
  const faint = onBoard ? colors.mutedForeground : colors.plateQuiet
  const quiet = [TYPE.small(lang), { color: faint }]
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
        <Words numberOfLines={2} style={[TYPE.rowName(lang), { color: ink }]}>
          {place.name(lang)}
        </Words>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tone }} />
          <Words style={[quiet, !byPeople && { fontVariant: ['tabular-nums'] }]}>{byPeople ? level : s.aboutPeople(people)}</Words>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {byPeople && <Words style={[TYPE.rowEnd(lang), { color: ink, fontSize: 15, lineHeight: 21, fontVariant: ['tabular-nums'] }]}>{people}</Words>}
        <ChevronRight size={16} strokeWidth={2.4} color={faint} style={{ marginRight: -4 }} />
      </View>
    </Pressable>
  )
}
