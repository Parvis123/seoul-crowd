import { getLocales } from 'expo-localization'
import { type ReactNode, useMemo, useState } from 'react'

import { type Lang, STRINGS } from '@shared/strings'

import { startingLang } from './starting-lang'
import { LanguageContext } from './use-language'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang] = useState<Lang>(() => startingLang(getLocales().map((locale) => locale.languageTag)))
  const value = useMemo(() => ({ lang, s: STRINGS[lang] }), [lang])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
