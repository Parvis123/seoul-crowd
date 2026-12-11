import { rememberShape, shapeOf } from './shape'
import { storage } from './storage'

jest.mock('./storage', () => {
  const kept = new Map<string, string>()
  return { storage: { get: jest.fn((key: string) => kept.get(key) ?? null), set: jest.fn((key: string, value: string) => void kept.set(key, value)) } }
})

const KEY = 'seoul-crowd:shapes'
const USUAL = { rows: 1, spurs: 0, plates: 2 }

beforeEach(() => storage.set(KEY, '{}'))

test('a station never opened has the usual shape: one row, no spurs, two plates', () => expect(shapeOf('nowhere')).toEqual(USUAL))
test('no station at all has the usual shape', () => expect(shapeOf(null)).toEqual(USUAL))

test('a remembered shape comes back', () => {
  rememberShape('seoul', { rows: 2, spurs: 0, plates: 4 })
  expect(shapeOf('seoul')).toEqual({ rows: 2, spurs: 0, plates: 4 })
})

test('an ordinary shape is not stored, and takes away what was stored before', () => {
  rememberShape('seoul', { rows: 2, spurs: 0, plates: 4 })
  rememberShape('seoul', USUAL)
  expect(JSON.parse(storage.get(KEY)!)).toEqual({})
})

test.each([['[2,0]'], ['[2,0,13]'], ['[2,0,-1]'], ['[2,0.5,4]'], ['"big"'], ['{"rows":2}']])('a stored value of %s gives the usual shape', (stored) => {
  storage.set(KEY, `{"seoul":${stored}}`)
  expect(shapeOf('seoul')).toEqual(USUAL)
})

test('stored text that is not JSON gives the usual shape', () => {
  storage.set(KEY, 'not json')
  expect(shapeOf('seoul')).toEqual(USUAL)
})

test('a stored shape of nothing still draws one row and one plate', () => {
  storage.set(KEY, '{"seoul":[0,0,0]}')
  expect(shapeOf('seoul')).toEqual({ rows: 1, spurs: 0, plates: 1 })
})
