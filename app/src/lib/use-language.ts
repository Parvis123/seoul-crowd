import { createContext, useContext } from 'react'

import { type Lang, STRINGS, type Strings } from '@shared/strings'

export type LanguageValue = { lang: Lang; s: Strings; setLang: (lang: Lang) => void }

export const LanguageContext = createContext<LanguageValue>({ lang: 'en', s: STRINGS.en, setLang: () => {} })

/** The language in use, its strings, and the way to change it. The app starts in the phone's language. */
export const useLanguage = () => useContext(LanguageContext)
