import { boardKeys, keyShown, underKey } from '@shared/view/board-keys'

const [one, two, six] = [{ id: 'line1' }, { id: 'line2' }, { id: 'line6' }]
const way = (line: { id: string }, heading: 'on' | 'back', toward: string | null = null, loop = false) => ({ line, heading, toward, loop })

// Seongsu: the loop both ways, and the branch that sets out for Sinseol-dong.
const seongsu = [way(two, 'back'), way(two, 'on'), way(two, 'back', '신설동')]
// Sindorim: Line 1, Line 2's loop, and the branch for Kkachisan.
const sindorim = [way(one, 'back'), way(one, 'on'), way(two, 'back'), way(two, 'on'), way(two, 'on', '까치산')]
// Eungam: one platform's trains set out round Line 6's loop.
const eungam = [way(six, 'back'), way(six, 'back', '역촌', true)]

test('an ordinary station has one key, for its line', () => {
  expect(boardKeys([way(two, 'back'), way(two, 'on')])).toEqual([{ id: 'line2', line: two, toward: null, heading: null }])
})

test('a branch has a key of its own, after its line', () => {
  expect(boardKeys(seongsu).map((key) => key.id)).toEqual(['line2', 'line2>신설동'])
  expect(boardKeys(seongsu)[1]).toEqual({ id: 'line2>신설동', line: two, toward: '신설동', heading: 'back' })
})

test('a branch follows its own line, not the last one', () => {
  expect(boardKeys(sindorim).map((key) => key.id)).toEqual(['line1', 'line2', 'line2>까치산'])
})

test('a loop is not a branch: it stays with its line', () => {
  expect(boardKeys(eungam).map((key) => key.id)).toEqual(['line6'])
})

test('a line key holds its main ways and its loop, and a branch key its branch', () => {
  const [line, branch] = boardKeys(seongsu)
  expect(underKey(seongsu, line)).toEqual([seongsu[0], seongsu[1]])
  expect(underKey(seongsu, branch)).toEqual([seongsu[2]])
  expect(underKey(eungam, boardKeys(eungam)[0])).toEqual(eungam)
})

test('the key shown is the first wish the station has', () => {
  const keys = boardKeys(sindorim)
  expect(keyShown(keys, ['line2>까치산', 'line1'])?.id).toBe('line2>까치산')
  expect(keyShown(keys, [null, 'line2'])?.id).toBe('line2')
  expect(keyShown(keys, [null, null])?.id).toBe('line1')
})

test('a branch followed to a station without it stays on the branch’s line', () => {
  // Sinseol-dong, at the branch's far end: Line 1 first, then Line 2.
  const keys = boardKeys([way(one, 'back'), way(one, 'on'), way(two, 'on')])
  expect(keyShown(keys, ['line2>신설동', null])?.id).toBe('line2')
})

test('a station with no keys shows none', () => expect(keyShown([], ['line2'])).toBeNull())
