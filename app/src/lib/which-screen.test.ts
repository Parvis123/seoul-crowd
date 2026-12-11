import { onPlaces } from './which-screen'

test('the Places screen is Places', () => expect(onPlaces('/places')).toBe(true))
test('Trains is not', () => expect(onPlaces('/')).toBe(false))
test("a place's sheet is still Places, so the switch stays put behind it", () => expect(onPlaces('/place/POI014')).toBe(true))
