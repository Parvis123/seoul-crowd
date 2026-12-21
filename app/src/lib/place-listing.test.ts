import { CrowdLevel, PlaceDirectory, type RawPlaceFile } from '@shared/model/place'

import { placeListing } from '@shared/view/place-listing'

const names = CrowdLevel.all.map((level) => level.korean)
const place = (code: string, label: string, rank: number, people: number) => ({
  name: label,
  label,
  code,
  readings: 10,
  first_reading: '2026-11-01 10:00',
  latest: { time: '2026-12-11 16:00', level: names[rank], min: people - 500, max: people + 500 },
  grid: [],
})
const file: RawPlaceFile = {
  generated_at: '2026-12-11T07:00:00Z',
  level_names: names,
  places: [place('A', 'Gangnam station', 3, 80_000), place('B', 'Hongdae', 2, 90_000), place('C', 'Yeouido', 1, 120_000), place('D', 'Seoul Forest', 2, 9_000)],
}
const places = PlaceDirectory.fromFile(file)
const codes = (list: readonly { code: string }[]) => list.map((each) => each.code)

test('with nothing typed and nothing asked for, the sign does not show', () =>
  expect(placeListing(places, '  ', null)).toEqual({ listed: false, picked: null, ranked: [] }))

test('asked for every place, it lists them most crowded first', () => {
  const { listed, ranked } = placeListing(places, '', 'all')
  expect(listed).toBe(true)
  expect(codes(ranked)[0]).toBe('A')
  expect(ranked).toHaveLength(4)
})

test('typing searches every place', () => expect(codes(placeListing(places, 'hong', null).ranked)).toEqual(['B']))

test('a pressed count lists the places at that level, most people first', () => {
  const { picked, ranked } = placeListing(places, '', 2)
  expect(picked).toBe(CrowdLevel.all[2])
  expect(codes(ranked)).toEqual(['B', 'D'])
})

test('a level nowhere is at is not picked, and lists nothing', () =>
  expect(placeListing(places, '', 0)).toEqual({ listed: false, picked: null, ranked: [] }))

test('typing wins over a pressed count', () => {
  const { picked, ranked } = placeListing(places, 'yeou', 2)
  expect(picked).toBeNull()
  expect(codes(ranked)).toEqual(['C'])
})

test('a search that finds nothing still shows the sign, empty', () =>
  expect(placeListing(places, 'zzz', null)).toEqual({ listed: true, picked: null, ranked: [] }))
