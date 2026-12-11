// The keys on a station's board. A station shows one key's trains at a time. Each line with plates has
// a key, and so does a branch that sets out from the station, or a fork's other arm: its trains leave
// from a platform of their own, so they are a choice of their own and not a third plate under the line.

type Way<L> = { line: L; heading: 'on' | 'back'; toward: string | null; loop: boolean }

export type BoardKey<L> = {
  /** The line's id, and for a branch the stop its trains head for after it. Kept on the phone as the choice made. */
  id: string
  line: L
  /** The stop a branch's trains head for, as the station list names it. Null for the line itself. */
  toward: string | null
  /** The side a branch sets out on. Null for the line itself. */
  heading: 'on' | 'back' | null
}

// A loop's trains go on round their own line, so they stay under the line's key. Eungam is the one case.
const branch = (way: { toward: string | null; loop: boolean }) => way.toward !== null && !way.loop

/** A station's keys, in the plates' order, each branch straight after its line. */
export function boardKeys<L extends { id: string }>(ways: readonly Way<L>[]): BoardKey<L>[] {
  const lines = [...new Set(ways.map((way) => way.line))]
  return lines.flatMap((line) => {
    const mine = ways.filter((way) => way.line === line)
    const main: BoardKey<L>[] = mine.some((way) => !branch(way)) ? [{ id: line.id, line, toward: null, heading: null }] : []
    const arms = mine.filter(branch).map((way) => ({ id: `${line.id}>${way.toward}`, line, toward: way.toward, heading: way.heading }))
    return [...main, ...arms.filter((arm, index) => arms.findIndex((each) => each.id === arm.id) === index)]
  })
}

/** The ways whose plates a key shows. */
export function underKey<W extends Way<{ id: string }>>(ways: readonly W[], key: BoardKey<W['line']>): W[] {
  return ways.filter((way) => way.line === key.line && (key.toward === null ? !branch(way) : branch(way) && way.toward === key.toward))
}

/**
 * The key a station shows: the first of the wishes that the station has, otherwise its first key.
 * A wish for a branch the station does not have is a wish for that branch's line, so a look along
 * a branch stays on its line where the branch has no key.
 */
export function keyShown<K extends { id: string }>(keys: readonly K[], wishes: readonly (string | null)[]): K | null {
  for (const wish of wishes) {
    if (wish === null) continue
    const key = keys.find((each) => each.id === wish) ?? keys.find((each) => each.id === wish.split('>')[0])
    if (key) return key
  }
  return keys[0] ?? null
}
