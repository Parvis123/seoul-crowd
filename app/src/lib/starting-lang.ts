import { LANGUAGES, type Lang } from '@shared/strings'

const isLang = (code: string | null | undefined): code is Lang => LANGUAGES.some((language) => language.code === code)

/**
 * The language the app opens in: the reader's own choice if they have made one, else the first of the
 * phone's languages that the app speaks, else English. Phone languages come as tags like "ko-KR".
 */
export function startingLang(stored: string | null, phoneLanguages: readonly string[]): Lang {
  if (isLang(stored)) return stored
  for (const tag of phoneLanguages) {
    const code = tag.split('-')[0].toLowerCase()
    if (isLang(code)) return code
  }
  return 'en'
}
