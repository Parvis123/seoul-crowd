import { LanguageButton } from '@/components/language-button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { LANGUAGES, type Lang, useLanguage } from '@/lib/i18n'

/** The language picker: one button in the header, and a short menu under it with each language under its own name. */
export function LanguageMenu() {
  const { lang, setLang } = useLanguage()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <LanguageButton />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-40 p-1.5">
        <DropdownMenuRadioGroup value={lang} onValueChange={(next) => setLang(next as Lang)}>
          {LANGUAGES.map(({ code, name }) => (
            <DropdownMenuRadioItem key={code} value={code} lang={code} className="py-2 pl-2.5 max-sm:py-3">
              {name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
