import { useColorScheme } from 'react-native'

import { COLORS, type Palette } from './colors'

/** The colours for the phone's light or dark setting. The app has no theme control of its own. */
export function useTheme(): { scheme: 'light' | 'dark'; colors: Palette } {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  return { scheme, colors: COLORS[scheme] }
}
