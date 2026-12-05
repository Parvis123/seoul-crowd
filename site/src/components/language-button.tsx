import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from 'cn'

import { Flag } from '@/components/flag'
import { Button } from '@/components/ui/button'
import { LANGUAGES, useLanguage } from '@/lib/i18n'

/** A header key: a white board 44px tall with a hairline border, like the name board it sits above. */
export const KEY = 'h-11 rounded-lg border-border bg-card hover:bg-muted dark:border-border dark:bg-card dark:hover:bg-muted'

/**
 * The button that opens the language menu, showing the language in use: its
 * three letters, and before them, where there is room, its flag. It is
 * a part of its own so the header can draw it at once, before the menu, which
 * brings a dropdown and its positioning code, has loaded.
 */
export function LanguageButton({ className, ...props }: ComponentProps<typeof Button>) {
  const { lang, s } = useLanguage()
  const current = LANGUAGES.find((language) => language.code === lang) ?? LANGUAGES[0]
  return (
    <Button variant="outline" aria-label={`${s.language}: ${current.name}`} {...props} className={cn(KEY, 'w-12 gap-1.5 px-0 text-[13px] font-extrabold sm:w-auto sm:px-3', className)}>
      {/* A phone has room for the letters alone. The flags are in the menu. */}
      <span className="hidden sm:contents">
        <Flag lang={current.code} />
      </span>
      {current.short}
      <ChevronDown className="text-muted-foreground max-sm:hidden" />
    </Button>
  )
}
