import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect } from 'react'
import { View } from 'react-native'

import { usePlaces } from '@/api/queries'
import { PlaceSheet } from '@/components/place-sheet'
import { wayOut } from '@/lib/way-out'
import { useTheme } from '@/theme/use-theme'

/** A place's sheet. New figures change it where it stands. A place the figures no longer have closes it. */
export default function PlaceRoute() {
  const { colors } = useTheme()
  const router = useRouter()
  const { code } = useLocalSearchParams<{ code: string }>()
  const { data: places } = usePlaces()
  const place = places?.get(code) ?? null
  const gone = places !== undefined && place === null
  useEffect(() => {
    if (!gone) return
    if (wayOut(router.canGoBack()) === 'back') router.back()
    else router.replace('/places')
  }, [gone, router])
  // The close key goes back to what is under the sheet. Opened from a link there is nothing under it, so Places takes its place.
  const close = () => {
    if (wayOut(router.canGoBack()) === 'back') router.back()
    else router.replace('/places')
  }
  return place ? <PlaceSheet place={place} onClose={close} /> : <View style={{ flex: 1, backgroundColor: colors.plate }} />
}
