// What a station's screen is made of, kept in this browser so the outline shown
// while the figures load is the size of what replaces it. A station on two
// lines, or one where a branch leaves, has a taller board and more plates.

export type Shape = {
  /** Lines on the name board. */
  rows: number
  /** Of those, the ones with a branch's stop listed under them. */
  spurs: number
  /** Direction plates. */
  plates: number
}

/** An ordinary station: one line, two ways. */
const USUAL: Shape = { rows: 1, spurs: 0, plates: 2 }

const KEY = 'seoul-crowd:shapes'

function kept(): Record<string, unknown> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return all && typeof all === 'object' ? (all as Record<string, unknown>) : {}
  } catch {
    return {} // storage can be blocked, or hold something else; the outline is then the usual one
  }
}

/** The shape a station had when it was last open here, or the usual one. */
export function shapeOf(station: string | null): Shape {
  const shape = station ? kept()[station] : null
  if (!Array.isArray(shape) || shape.length !== 3 || !shape.every((part) => Number.isInteger(part) && part >= 0 && part <= 12)) return USUAL
  return { rows: Math.max(1, shape[0]), spurs: shape[1], plates: Math.max(1, shape[2]) }
}

export function rememberShape(station: string, { rows, spurs, plates }: Shape) {
  try {
    const all = kept()
    // An ordinary station needs no entry: it is what the outline draws anyway.
    if (rows === USUAL.rows && spurs === USUAL.spurs && plates === USUAL.plates) delete all[station]
    else all[station] = [rows, spurs, plates]
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // nothing to do: see above
  }
}
