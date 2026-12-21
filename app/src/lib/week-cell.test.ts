import { cellAt, labelled } from '@shared/view/week-cell'

// A grid 276 wide after a 36 gutter: 24 squares of 10. Seven rows of 24.
const size = { width: 276, height: 168 }

test('a point finds its square', () => expect(cellAt(36 + 55, 24 * 2 + 3, size, 36)).toEqual({ day: 2, hour: 5 }))
test('the first and last squares', () => {
  expect(cellAt(36, 0, size, 36)).toEqual({ day: 0, hour: 0 })
  expect(cellAt(275.9, 167.9, size, 36)).toEqual({ day: 6, hour: 23 })
})
test('a finger that slides past an edge keeps the nearest square', () => {
  expect(cellAt(400, 30, size, 36)).toEqual({ day: 1, hour: 23 })
  expect(cellAt(10, 30, size, 36)).toEqual({ day: 1, hour: 0 })
  expect(cellAt(100, -5, size, 36)?.day).toBe(0)
  expect(cellAt(100, 500, size, 36)?.day).toBe(6)
})
test('a grid not yet measured has no squares', () => expect(cellAt(50, 50, { width: 0, height: 0 }, 36)).toBeNull())

test('every sixth hour is named', () => expect([0, 6, 12, 18].every((hour) => labelled(hour, 9))).toBe(true))
test('the hour being read is named', () => expect(labelled(9, 9)).toBe(true))
test('a regular name steps aside when the hour being read is close', () => expect(labelled(12, 10)).toBe(false))
test('the last two hours go unnamed, since the name would run off the edge', () => expect(labelled(23, 23)).toBe(false))
