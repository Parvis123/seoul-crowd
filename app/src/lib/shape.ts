import { storage } from './storage'

// What a station's screen is made of, kept on the phone so the outline shown while the figures load is
// the size of what replaces it. A station on more than one line has a row of keys over its plates, and one
// where a branch leaves has a taller board and more plates. The site keeps the same under the same key,
// but there every line is on the screen at once, so its numbers are larger.

export type Shape = {
  /** Lines with plates. More than one puts a row of keys over the plates. */
  rows: number
  /** Whether the line shown has a branch's stop listed under its own: 0 or 1. */
  spurs: number
  /** Direction plates of the line shown. */
  plates: number
}

/** An ordinary station: one line, two ways. */
const USUAL: Shape = { rows: 1, spurs: 0, plates: 2 }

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
  if (!Array.isArray(shape) || shape.length !== 3 || !shape.every((part) => Number.isInteger(part) && part >= 0 && part <= 12)) return USUAL
  return { rows: Math.max(1, shape[0]), spurs: shape[1], plates: Math.max(1, shape[2]) }
}

export function rememberShape(station: string, { rows, spurs, plates }: Shape) {
  const all = kept()
  // An ordinary station needs no entry: it is what the outline draws anyway.
  if (rows === USUAL.rows && spurs === USUAL.spurs && plates === USUAL.plates) delete all[station]
  else all[station] = [rows, spurs, plates]
  storage.set(KEY, JSON.stringify(all))
}
