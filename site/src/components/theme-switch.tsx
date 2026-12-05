import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useState } from 'react'

import { KEY } from '@/components/language-button'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/lib/i18n'

// The sun and the moon share one spot. One turns and shrinks away as the other turns in (see index.css).
// With motion turned down on the device they swap at once.
const ARRIVING = 'animate-turn-in motion-reduce:animate-none'
const LEAVING = 'opacity-0 animate-turn-out motion-reduce:animate-none'

/**
 * Light or dark, in one click. The page follows the device's own setting until
 * the switch is used, and goes back to following it whenever the choice comes
 * out the same as the device's, so there is no third "system" position to pick.
 */
export function ThemeSwitch() {
  const { resolvedTheme, systemTheme, setTheme } = useTheme()
  const { s } = useLanguage()
  // On arrival the right one of the two is simply there. They turn into each other only once the switch is used.
  const [used, setUsed] = useState(false)
  const dark = resolvedTheme === 'dark'

  return (
    <Button
      variant="outline"
      size="icon"
      role="switch"
      aria-checked={dark}
      aria-label={s.themeDark}
      onClick={() => {
        const next = dark ? 'light' : 'dark'
        setUsed(true)
        setTheme(next === systemTheme ? 'system' : next)
      }}
      className={`relative w-11 ${KEY}`}
    >
      <Sun className={`size-5 ${used ? (dark ? LEAVING : ARRIVING) : 'dark:opacity-0'}`} />
      <Moon className={`absolute size-5 ${used ? (dark ? ARRIVING : LEAVING) : 'opacity-0 dark:opacity-100'}`} />
    </Button>
  )
}
