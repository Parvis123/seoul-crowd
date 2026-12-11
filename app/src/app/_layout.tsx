import { QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { type ReactNode, useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import Animated, { FadeOut } from 'react-native-reanimated'

import { queryClient } from '@/api/client'
import { useCrowding } from '@/api/queries'
import { Opening } from '@/components/opening'
import { LanguageProvider } from '@/lib/language'
import { useAppFonts } from '@/theme/fonts'

// The phone's own launch image stays up until the fonts are in, so no word is first drawn in the wrong face.
void SplashScreen.preventAutoHideAsync()

/** The opening screen is never up for less than this, so it does not flash by. */
const AT_LEAST = 600
const FADE = 200

/**
 * Keeps the opening screen over the app until the first train figures have loaded or failed.
 * The screens are drawn underneath meanwhile, so they are ready when it fades.
 */
function BehindTheOpening({ children }: { children: ReactNode }) {
  const { crowding, isError } = useCrowding()
  const [longEnough, setLongEnough] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setLongEnough(true), AT_LEAST)
    return () => clearTimeout(timer)
  }, [])
  const open = longEnough && (crowding !== null || isError)
  return (
    <View style={{ flex: 1 }}>
      {children}
      {!open && (
        <Animated.View exiting={FadeOut.duration(FADE)} style={StyleSheet.absoluteFill}>
          <Opening />
        </Animated.View>
      )}
    </View>
  )
}

// A link straight to a place still has the two screens under its sheet, so there is something to drag it down to.
// The router reads this by name from this file, so it cannot live elsewhere.
// oxlint-disable-next-line react/only-export-components
export const unstable_settings = { initialRouteName: '(tabs)' }

export default function Layout() {
  const ready = useAppFonts()

  useEffect(() => {
    if (ready) SplashScreen.hide()
  }, [ready])

  if (!ready) return null
  return (
    // The charts on the train plates are read with a finger, which needs this at the root. A place's sheet is its own window and has its own.
    <GestureHandlerRootView style={{ flex: 1 }}>
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <StatusBar style="auto" />
        <BehindTheOpening>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            {/* A place opens as the phone's own sheet over the screen it came from. It is dragged down to close. */}
            <Stack.Screen name="place/[code]" options={{ presentation: 'modal' }} />
          </Stack>
        </BehindTheOpening>
      </LanguageProvider>
    </QueryClientProvider>
    </GestureHandlerRootView>
  )
}
