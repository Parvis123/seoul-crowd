import { createContext, useContext } from 'react'

import { type Lang, STRINGS, type Strings } from '@shared/strings'

export type LanguageValue = { lang: Lang; s: Strings }

export const LanguageContext = createContext<LanguageValue>({ lang: 'en', s: STRINGS.en })

/** The language in use and its strings. The app follows the phone, so there is no way to change it here. */
export const useLanguage = () => useContext(LanguageContext)
