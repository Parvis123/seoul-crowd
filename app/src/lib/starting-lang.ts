import { LANGUAGES, type Lang } from '@shared/strings'

export const isLang = (code: string | null): code is Lang => LANGUAGES.some((language) => language.code === code)

/**
 * The language the app opens in: the one chosen in the app before, else the first of the phone's
 * languages that the app speaks, else English. Phone languages come as tags like "ko-KR". iOS also
 * lets a person set one app's language in Settings, and that choice comes first in the phone's list.
 */
export function startingLang(phoneLanguages: readonly string[], chosen: string | null = null): Lang {
  if (isLang(chosen)) return chosen
  for (const tag of phoneLanguages) {
    const code = tag.split('-')[0].toLowerCase()
    if (isLang(code)) return code
  }
  return 'en'
}
