/** One square of the week grid: a weekday, Monday first, and an hour. */
export type Cell = { day: number; hour: number }

const within = (value: number, most: number) => Math.min(most, Math.max(0, Math.floor(value)))

/**
 * The square under a point on the week grid, which is seven rows of 24 squares with the days' names in a
 * gutter on the left. A finger that slides past an edge keeps the nearest square, so reading along a row
 * does not stop at the grid's end. Null before the grid has been measured.
 */
export function cellAt(x: number, y: number, size: { width: number; height: number }, gutter: number): Cell | null {
  const across = size.width - gutter
  if (across <= 0 || size.height <= 0) return null
  return { day: within((y / size.height) * 7, 6), hour: within(((x - gutter) / across) * 24, 23) }
}

/**
 * Whether an hour is named under the grid. Every sixth hour is, and so is the hour being read. A name is
 * about three squares wide, so a regular one steps aside when the hour being read is that close, and the
 * last two hours go without (they would run off the edge).
 */
export const labelled = (hour: number, active: number) => (hour === active ? hour % 6 === 0 || hour < 22 : hour % 6 === 0 && Math.abs(hour - active) >= 3)
