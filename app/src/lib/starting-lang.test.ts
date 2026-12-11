import { startingLang } from './starting-lang'

test('a Korean phone starts in Korean', () => expect(startingLang(['ko'])).toBe('ko'))
test('a Korean phone with a region starts in Korean', () => expect(startingLang(['ko-KR', 'en-US'])).toBe('ko'))
test('an English phone starts in English', () => expect(startingLang(['en-GB'])).toBe('en'))
test('a French phone starts in English', () => expect(startingLang(['fr-FR'])).toBe('en'))
test('no phone languages at all starts in English', () => expect(startingLang([])).toBe('en'))
test('the first of the phone languages the app speaks wins', () => expect(startingLang(['fr-FR', 'ko-KR'])).toBe('ko'))
