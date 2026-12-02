import { useTheme } from 'next-themes'
import { useEffect } from 'react'

// The page background in each theme, as index.css sets it (--background), written the way a browser's own frame understands.
const BACKGROUND = { light: '#f3f7fc', dark: '#070e1d' }

/**
 * Paints the browser's frame (a phone's status bar, an installed app's title bar)
 * the colour of the page. index.html covers the first paint by the device's own
 * setting; this follows the theme chosen in the menu.
 */
export function useThemeColor() {
  const { resolvedTheme } = useTheme()
  useEffect(() => {
    if (resolvedTheme !== 'light' && resolvedTheme !== 'dark') return
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) meta.content = BACKGROUND[resolvedTheme]
  }, [resolvedTheme])
}
