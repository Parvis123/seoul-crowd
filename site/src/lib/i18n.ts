import { createContext, useContext } from 'react'

import { type Lang, STRINGS, type Strings } from '@shared/strings'

// The words themselves live in shared/strings.ts, where the app reads them too.
// This file keeps only the part that needs React.
export * from '@shared/strings'

type LanguageValue = { lang: Lang; setLang: (lang: Lang) => void; s: Strings }

export const LanguageContext = createContext<LanguageValue>({ lang: 'en', setLang: () => {}, s: STRINGS.en })

export const useLanguage = () => useContext(LanguageContext)
