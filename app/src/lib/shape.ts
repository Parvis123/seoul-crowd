import { storage } from './storage'

// What a station's screen is made of, kept on the phone so the outline shown while the figures load is
// the size of what replaces it. A station on more than one line, or one a branch leaves, has more keys
// on its board, and the key shown can have one plate or two. Every board is the same height. The site
// keeps a shape too, but there every line is on the screen at once, so its numbers are larger.

export type Shape = {
  /** Keys on the board: one for each line with plates and for each branch. */
  rows: number
  /** Direction plates of the key shown. */
  plates: number
}

/** An ordinary station: one line, two ways. */
const USUAL: Shape = { rows: 1, plates: 2 }

const KEY = 'seoul-crowd:shapes'

function kept(): Record<string, unknown> {
  try {
    const all: unknown = JSON.parse(storage.get(KEY) ?? '{}')
    return all && typeof all === 'object' ? (all as Record<string, unknown>) : {}
  } catch {
    return {} // the store can hold something else; the outline is then the usual one
  }
}

/** The shape a station had when it was last open here, or the usual one. */
export function shapeOf(station: string | null): Shape {
  const shape = station ? kept()[station] : null
  // A shape kept before branches had keys has three parts. It is passed over, and kept afresh on the next visit.
  if (!Array.isArray(shape) || shape.length !== 2 || !shape.every((part) => Number.isInteger(part) && part >= 0 && part <= 12)) return USUAL
  return { rows: Math.max(1, shape[0]), plates: Math.max(1, shape[1]) }
}

export function rememberShape(station: string, { rows, plates }: Shape) {
  const all = kept()
  // An ordinary station needs no entry: it is what the outline draws anyway.
  if (rows === USUAL.rows && plates === USUAL.plates) delete all[station]
  else all[station] = [rows, plates]
  storage.set(KEY, JSON.stringify(all))
}
