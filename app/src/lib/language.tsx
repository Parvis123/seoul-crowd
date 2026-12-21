import { getLocales } from 'expo-localization'
import { type ReactNode, useMemo, useState } from 'react'

import { type Lang, STRINGS } from '@shared/strings'

import { startingLang } from './starting-lang'
import { storage } from './storage'
import { LanguageContext } from './use-language'

const KEY = 'seoul-crowd:lang'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => startingLang(getLocales().map((locale) => locale.languageTag), storage.get(KEY)))
  const value = useMemo(
    () => ({
      lang,
      s: STRINGS[lang],
      // The phone keeps the choice, so the app opens in it next time whatever the phone's own language.
      setLang: (next: Lang) => {
        storage.set(KEY, next)
        setLangState(next)
      },
    }),
    [lang],
  )
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
