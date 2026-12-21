// Which line a station's screen is showing. A station on more than one line shows one at a time, chosen
// by the keys on its board, and this browser keeps the last choice for each station.

const KEY = 'seoul-crowd:lines'

function kept(): Record<string, unknown> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return all && typeof all === 'object' && !Array.isArray(all) ? (all as Record<string, unknown>) : {}
  } catch {
    return {} // storage can be blocked, or hold something else; the station then opens on its first line
  }
}

/** The id of the key last chosen at a station, or null. */
export function lineKept(station: string): string | null {
  const line = kept()[station]
  return typeof line === 'string' ? line : null
}

export function keepLine(station: string, line: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...kept(), [station]: line }))
  } catch {
    // nothing to do: see above
  }
}
