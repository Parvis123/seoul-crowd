import { storage } from './storage'

// The phone's store, stood in for by a map that can be made to fail.
const mockStore = { values: new Map<string, string>(), broken: false }

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (key: string) => {
      if (mockStore.broken) throw new Error('the store is broken')
      return mockStore.values.get(key) ?? null
    },
    setItemSync: (key: string, value: string) => {
      if (mockStore.broken) throw new Error('the store is broken')
      mockStore.values.set(key, value)
    },
  },
}))

beforeEach(() => {
  mockStore.values.clear()
  mockStore.broken = false
})

test('a value set is the value read', () => {
  storage.set('k', 'v')
  expect(storage.get('k')).toBe('v')
})

test('a key never set reads as null', () => expect(storage.get('absent')).toBeNull())

test('a store that throws on read gives null', () => {
  storage.set('k', 'v')
  mockStore.broken = true
  expect(storage.get('k')).toBeNull()
})

test('a store that throws on write does not throw', () => {
  mockStore.broken = true
  expect(() => storage.set('k', 'v')).not.toThrow()
})
