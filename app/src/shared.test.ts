import { bandOf } from '@shared/model/crowding'
import { STRINGS } from '@shared/strings'

test('the app reads the shared model and strings', () => {
  expect([bandOf(33), bandOf(34), bandOf(79), bandOf(80), bandOf(119), bandOf(120)]).toEqual([0, 1, 1, 2, 2, 3])
  expect(STRINGS.en.title).toBe('Seoul crowd')
  expect(STRINGS.ko.title).toBe('서울 혼잡도')
})
