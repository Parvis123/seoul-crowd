import { useRouter } from 'expo-router'
import { type ComponentRef, type ReactNode, useCallback, useRef, useState } from 'react'
import { Keyboard, RefreshControl, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import type { Place } from '@shared/model/place'

import { usePlaces } from '@/api/queries'
import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { useTheme } from '@/theme/use-theme'

import { About } from './about'
import { LoadFailed } from './load-failed'
import { PlaceList } from './place-list'
import { PLACE_SEARCH_ROW, usePlaceSearch } from './place-search'
import { PlacesOutline } from './places-outline'
import { ReadingStamp } from './reading-stamp'
import { SeoulBoard } from './seoul-board'

/** How many places each of the two short lists names. */
const LIST_SIZE = 5

/**
 * The second screen: how crowded the city's busy places are right now.
 *
 * Two short lists answer two different questions: which places are most crowded for themselves, and which
 * hold the most people. The city's crowd level sets a place against its own usual peak, so a small park
 * can be crowded with a few thousand people while a district holding twenty times as many is not.
 *
 * Every place is one search away, from the foot of the Seoul board. What it finds, or every place, is
 * listed on a dark sign joined to the board's foot. A count on the board is a key to the same sign.
 * A place opens as a sheet over this screen.
 *
 * Unlike the site's, it has no headline: the first list gives the same answer, with four more.
 */
export function PlacesScreen() {
  const { colors } = useTheme()
  const { s } = useLanguage()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { data: places, isError, refetch } = usePlaces()
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  const [refreshing, setRefreshing] = useState(false)
  /** How far down the page the board ends, for bringing the search to the top. */
  const boardEnd = useRef(0)

  const open = (place: Place) => {
    // The keyboard would otherwise stay up over the sheet, since the search keeps its place under it.
    Keyboard.dismiss()
    router.push({ pathname: '/place/[code]', params: { code: place.code } })
  }
  const search = usePlaceSearch({
    places: places ?? null,
    onOpen: open,
    // The search goes to the top of the screen, so what it finds has the room between it and the keyboard.
    onFocus: () => scroll.current?.scrollTo({ y: Math.max(0, boardEnd.current - PLACE_SEARCH_ROW - insets.top - 8), animated: true }),
  })

  const refresh = useCallback(async () => {
    setRefreshing(true)
    tick()
    await refetch()
    setRefreshing(false)
  }, [refetch])

  const frame = (children: ReactNode) => (
    <ScrollView
      ref={scroll}
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: insets.top + 14, paddingBottom: 24 }}
      // A row counts on the first tap, and dragging the page puts the keyboard away.
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.mutedForeground} />}
    >
      {children}
    </ScrollView>
  )

  if (!places) return frame(isError ? <LoadFailed /> : <PlacesOutline />)

  const crowded = places.mostCrowded(LIST_SIZE)
  return frame(
    <>
      <View onLayout={({ nativeEvent }) => (boardEnd.current = nativeEvent.layout.y + nativeEvent.layout.height)}>
        <SeoulBoard places={places} picked={search.picked} onPick={search.pick} joined={search.joined} foot={search.foot} />
      </View>
      {search.sign}
      <View style={{ marginTop: 20 }}>
        <ReadingStamp readAt={places.readAt} clock={places.newestClock} centred />
      </View>
      <View style={{ marginTop: 20, gap: 12 }}>
        {/* Late at night nowhere is more than relaxed, and a list of nothing is left out. */}
        {crowded.length > 0 && <PlaceList title={s.listCrowded} note={s.listCrowdedNote} places={crowded} onOpen={open} />}
        <PlaceList title={s.listPeople} note={s.listPeopleNote} places={places.mostPeople(LIST_SIZE)} onOpen={open} byPeople />
      </View>
      <About screen="places" />
    </>,
  )
}
