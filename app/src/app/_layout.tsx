import { QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'

import { queryClient } from '@/api/client'
import { LanguageProvider } from '@/lib/language'
import { useAppFonts } from '@/theme/fonts'

// The opening screen stays up until the fonts are in, so no word is first drawn in the wrong face.
void SplashScreen.preventAutoHideAsync()

export default function Layout() {
  const ready = useAppFonts()

  useEffect(() => {
    if (ready) SplashScreen.hide()
  }, [ready])

  if (!ready) return null
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </LanguageProvider>
    </QueryClientProvider>
  )
}
