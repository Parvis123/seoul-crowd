import { createContext, useContext } from 'react'

import { type Lang, STRINGS, type Strings } from '@shared/strings'

export type LanguageValue = { lang: Lang; setLang: (lang: Lang) => void; s: Strings }

export const LanguageContext = createContext<LanguageValue>({ lang: 'en', setLang: () => {}, s: STRINGS.en })

/** The language in use, its strings, and a way to change it. The same shape as the site's. */
export const useLanguage = () => useContext(LanguageContext)
