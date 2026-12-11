import { storage } from './storage'

// Which line a station's screen is showing. A station on more than one line shows one at a time, chosen
// by the keys on its board, and the phone keeps the last choice for each station.

const KEY = 'seoul-crowd:lines'

function kept(): Record<string, unknown> {
  try {
    const all: unknown = JSON.parse(storage.get(KEY) ?? '{}')
    return all && typeof all === 'object' && !Array.isArray(all) ? (all as Record<string, unknown>) : {}
  } catch {
    return {} // the store can hold something else; the station then opens on its first line
  }
}

/** The id of the line last chosen at a station, or null. */
export function lineKept(station: string): string | null {
  const line = kept()[station]
  return typeof line === 'string' ? line : null
}

export function keepLine(station: string, line: string) {
  storage.set(KEY, JSON.stringify({ ...kept(), [station]: line }))
}

/**
 * The line a station shows: the first of the wishes that the station has, otherwise its first line.
 * The wishes come in order of weight: the line being followed from the station before, then the one kept.
 */
export function lineShown<L extends { id: string }>(lines: readonly L[], wishes: readonly (string | null)[]): L | null {
  for (const wish of wishes) {
    const line = wish === null ? undefined : lines.find((each) => each.id === wish)
    if (line) return line
  }
  return lines[0] ?? null
}
