import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect } from 'react'
import { View } from 'react-native'

import { usePlaces } from '@/api/queries'
import { PlaceSheet } from '@/components/place-sheet'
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
    if (gone && router.canGoBack()) router.back()
  }, [gone, router])
  return place ? <PlaceSheet place={place} /> : <View style={{ flex: 1, backgroundColor: colors.plate }} />
}
