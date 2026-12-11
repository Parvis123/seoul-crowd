import { startingLang } from './starting-lang'

test('a stored choice wins', () => expect(startingLang('ko', ['en-US'])).toBe('ko'))
test('a Korean phone starts in Korean', () => expect(startingLang(null, ['ko-KR', 'en-US'])).toBe('ko'))
test('an English phone starts in English', () => expect(startingLang(null, ['en-GB'])).toBe('en'))
test('any other phone starts in English', () => expect(startingLang(null, ['ja-JP', 'fr-FR'])).toBe('en'))
test('a stored value that is not a language is ignored', () => expect(startingLang('xx', ['ko-KR'])).toBe('ko'))
test('no phone languages at all starts in English', () => expect(startingLang(null, [])).toBe('en'))
test('the first of the phone languages the app speaks wins', () => expect(startingLang(null, ['ja-JP', 'ko-KR', 'en-US'])).toBe('ko'))
