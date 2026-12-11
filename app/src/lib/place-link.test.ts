import { placeLink } from './place-link'

test("a place's link is the website's address for it", () =>
  expect(placeLink('POI014')).toBe('https://parvis123.github.io/seoul-crowd/?view=places&place=POI014'))

test('a code is made safe for an address', () => expect(placeLink('A B')).toContain('place=A%20B'))
