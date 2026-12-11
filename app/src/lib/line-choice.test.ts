import { lineKept, lineShown, keepLine } from './line-choice'
import { storage } from './storage'

jest.mock('./storage', () => {
  const kept = new Map<string, string>()
  return { storage: { get: jest.fn((key: string) => kept.get(key) ?? null), set: jest.fn((key: string, value: string) => void kept.set(key, value)) } }
})

const KEY = 'seoul-crowd:lines'
const [one, three, five] = [{ id: 'line1' }, { id: 'line3' }, { id: 'line5' }]

beforeEach(() => storage.set(KEY, '{}'))

test('a station with nothing chosen opens on its first line', () => expect(lineShown([one, three, five], [null, null])).toBe(one))
test('the first wish the station has is the line shown', () => expect(lineShown([one, three, five], ['line5', 'line3'])).toBe(five))
test('a wish for a line the station does not have is passed over', () => expect(lineShown([one, three], ['line5', 'line3'])).toBe(three))
test('with no wish it has, the station opens on its first line', () => expect(lineShown([one, three], ['line5', null])).toBe(one))
test('a station with no lines shows none', () => expect(lineShown([], ['line5'])).toBeNull())

test('a kept line comes back for its station only', () => {
  keepLine('jongno3ga', 'line5')
  expect(lineKept('jongno3ga')).toBe('line5')
  expect(lineKept('gongdeok')).toBeNull()
})

test('a later choice replaces an earlier one', () => {
  keepLine('jongno3ga', 'line5')
  keepLine('jongno3ga', 'line3')
  expect(lineKept('jongno3ga')).toBe('line3')
})

test.each([['not json'], ['[1,2]'], ['"big"'], ['{"jongno3ga":5}']])('a store holding %s keeps no line', (stored) => {
  storage.set(KEY, stored)
  expect(lineKept('jongno3ga')).toBeNull()
})
