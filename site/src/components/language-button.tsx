import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from 'cn'

import { Flag } from '@/components/flag'
import { Button } from '@/components/ui/button'
import { FLAGS_DRAWN } from '@/lib/flag-emoji'
import { LANGUAGES, useLanguage } from '@/lib/i18n'

/**
 * The button that opens the language menu, showing the language in use: its
 * flag, and beside it, where there is room, its three letters. It is
 * a part of its own so the header can draw it at once, before the menu, which
 * brings a dropdown and its positioning code, has loaded.
 */
export function LanguageButton({ className, ...props }: ComponentProps<typeof Button>) {
  const { lang, s } = useLanguage()
  const current = LANGUAGES.find((language) => language.code === lang) ?? LANGUAGES[0]
  return (
    <Button variant="outline" aria-label={`${s.language}: ${current.name}`} {...props} className={cn('gap-1.5 max-sm:size-10 max-sm:px-0', className)}>
      <Flag lang={current.code} />
      {/* A phone has room for the flag alone. Where the device cannot draw flags, the letters take its place. */}
      <span className={FLAGS_DRAWN ? 'max-sm:hidden' : ''}>{current.short}</span>
      <ChevronDown className="text-muted-foreground max-sm:hidden" />
    </Button>
  )
}
