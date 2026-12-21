import { nextStop } from '@shared/view/next-stop'

const line = { id: '2' }
const here = { key: 'here' }
const jamsil = { key: 'jamsil' }
const dir = (over: object = {}) => ({
  neighbours: () => ({ back: 'Before', on: 'Jamsil' }),
  stopToward: () => 'Branch First',
  stationAt: (_line: unknown, name: string) => (name === 'Jamsil' ? jamsil : name === 'Branch First' ? { key: 'branch' } : null),
  ...over,
})
const yes = () => true

test('a plate opens the neighbour on the side its trains go', () =>
  expect(nextStop({ line, heading: 'on', toward: null }, here, dir(), yes)).toBe(jamsil))

test("a branch's plate opens the branch's first stop", () =>
  expect(nextStop({ line, heading: 'on', toward: 'Kkachisan' }, here, dir(), yes)).toEqual({ key: 'branch' }))

test('at the end of the line there is nothing to open', () =>
  expect(nextStop({ line, heading: 'on', toward: null }, here, dir({ neighbours: () => ({ back: 'Before', on: null }) }), yes)).toBeNull())

test('a stop the app has no figures for is not opened', () =>
  expect(nextStop({ line, heading: 'on', toward: null }, here, dir(), () => false)).toBeNull())
