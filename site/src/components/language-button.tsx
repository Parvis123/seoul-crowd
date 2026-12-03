import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from 'cn'

import { Button } from '@/components/ui/button'
import { LANGUAGES, useLanguage } from '@/lib/i18n'

/**
 * The button that opens the language menu, showing the language in use. It is
 * a part of its own so the header can draw it at once, before the menu, which
 * brings a dropdown and its positioning code, has loaded.
 */
export function LanguageButton({ className, ...props }: ComponentProps<typeof Button>) {
  const { lang, s } = useLanguage()
  const current = LANGUAGES.find((language) => language.code === lang) ?? LANGUAGES[0]
  return (
    <Button variant="outline" aria-label={`${s.language}: ${current.name}`} {...props} className={cn('gap-1 max-sm:size-10 max-sm:px-0', className)}>
      <span lang={current.code} className="sm:hidden">
        {current.short}
      </span>
      <span lang={current.code} className="max-sm:hidden">
        {current.name}
      </span>
      <ChevronDown className="text-muted-foreground max-sm:hidden" />
    </Button>
  )
}
