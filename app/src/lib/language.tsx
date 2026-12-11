import { getLocales } from 'expo-localization'
import { type ReactNode, useCallback, useMemo, useState } from 'react'

import { type Lang, STRINGS } from '@shared/strings'

import { startingLang } from './starting-lang'
import { storage } from './storage'
import { LanguageContext } from './use-language'

const KEY = 'lang'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() =>
    startingLang(
      storage.get(KEY),
      getLocales().map((locale) => locale.languageTag),
    ),
  )
  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    storage.set(KEY, next)
  }, [])
  const value = useMemo(() => ({ lang, setLang, s: STRINGS[lang] }), [lang, setLang])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
