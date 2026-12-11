import { LANGUAGES, type Lang } from '@shared/strings'

const isLang = (code: string): code is Lang => LANGUAGES.some((language) => language.code === code)

/**
 * The language the app opens in: the first of the phone's languages that the app speaks, else English.
 * Phone languages come as tags like "ko-KR". The app has no switch of its own: iOS lets a person set one
 * app's language in Settings, and that choice comes first in this list.
 */
export function startingLang(phoneLanguages: readonly string[]): Lang {
  for (const tag of phoneLanguages) {
    const code = tag.split('-')[0].toLowerCase()
    if (isLang(code)) return code
  }
  return 'en'
}
