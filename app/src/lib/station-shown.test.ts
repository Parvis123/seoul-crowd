import type { Station } from '@shared/model/station'

import { stationShown } from './station-shown'

// Small stand-ins: a station is only its key here, and the figures cover the keys listed.
const station = (key: string) => ({ key }) as Station
const [seoul, gangnam, jamsil] = ['seoul', 'gangnam', 'jamsil'].map(station)
const stations = { get: (key: string) => [seoul, gangnam, jamsil].find((each) => each.key === key) }
const figuresFor = (...covered: Station[]) => ({ covers: (each: Station) => covered.includes(each), stations: covered })

test('the wanted station shows when it has figures', () => {
  expect(stationShown({ wanted: 'gangnam', home: 'jamsil', stations, crowding: figuresFor(seoul, gangnam, jamsil) })).toBe(gangnam)
})

test('a wanted station without figures gives way to the reader’s own', () => {
  expect(stationShown({ wanted: 'gangnam', home: 'jamsil', stations, crowding: figuresFor(seoul, jamsil) })).toBe(jamsil)
})

test('when the reader’s own has no figures either, the busiest shows', () => {
  expect(stationShown({ wanted: 'gangnam', home: 'jamsil', stations, crowding: figuresFor(seoul) })).toBe(seoul)
})

test('on a first visit, with nothing wanted and no station of their own, the busiest shows', () => {
  expect(stationShown({ wanted: null, home: null, stations, crowding: figuresFor(seoul, gangnam) })).toBe(seoul)
})

test('a wanted station the directory does not know gives way', () => {
  expect(stationShown({ wanted: 'atlantis', home: null, stations, crowding: figuresFor(seoul) })).toBe(seoul)
})

test('with no figures loaded there is no station to show', () => {
  expect(stationShown({ wanted: 'gangnam', home: 'jamsil', stations, crowding: null })).toBeNull()
  expect(stationShown({ wanted: 'gangnam', home: 'jamsil', stations: null, crowding: null })).toBeNull()
})

test('figures that cover no station show none', () => {
  expect(stationShown({ wanted: 'gangnam', home: null, stations, crowding: figuresFor() })).toBeNull()
})
