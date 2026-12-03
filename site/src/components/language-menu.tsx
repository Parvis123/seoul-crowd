import { Flag } from '@/components/flag'
import { LanguageButton } from '@/components/language-button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { LANGUAGES, type Lang, useLanguage } from '@/lib/i18n'

/** The language picker: one button in the header, and under it a menu no wider than it needs to be, a flag and three letters for each language. */
export function LanguageMenu() {
  const { lang, setLang } = useLanguage()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <LanguageButton />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-auto min-w-0 p-1">
        <DropdownMenuRadioGroup value={lang} onValueChange={(next) => setLang(next as Lang)}>
          {LANGUAGES.map(({ code, name, short }) => (
            <DropdownMenuRadioItem key={code} value={code} aria-label={name} className="gap-2 py-1.5 pl-2 font-medium max-sm:py-2.5">
              <Flag lang={code} />
              {short}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
