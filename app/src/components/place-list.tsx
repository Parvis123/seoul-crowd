import { View } from 'react-native'

import type { Place } from '@shared/model/place'

import { useLanguage } from '@/lib/use-language'
import { TYPE } from '@/theme/type'
import { useTheme } from '@/theme/use-theme'

import { PlaceRow } from './place-row'
import { Words } from './words'

/**
 * A short list of places on a sign plate. `note` is a sentence under the title saying what the list is
 * ranked by, since the two lists are ranked by different things. With `byPeople` that is the headcount,
 * and each row ends in its number.
 */
export function PlaceList({ title, note, places, onOpen, byPeople = false }: { title: string; note: string; places: readonly Place[]; onOpen: (place: Place) => void; byPeople?: boolean }) {
  const { colors } = useTheme()
  const { lang } = useLanguage()
  return (
    <View style={{ borderRadius: 6, backgroundColor: colors.plate, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 }}>
      <View style={{ paddingBottom: 12 }}>
        <Words accessibilityRole="header" style={[TYPE.plateTitle(lang), { color: colors.plateForeground }]}>
          {title}
        </Words>
        <Words style={[TYPE.small(lang), { marginTop: 4, fontSize: 14, lineHeight: 18, color: colors.plateQuiet }]}>{note}</Words>
      </View>
      {places.map((place) => (
        <View key={place.code} style={{ borderTopWidth: 1, borderTopColor: colors.plateRule }}>
          <PlaceRow place={place} onOpen={onOpen} byPeople={byPeople} />
        </View>
      ))}
    </View>
  )
}
