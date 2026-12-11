import { bandOf } from '@shared/model/crowding'
import type { Strings } from '@shared/strings'

/**
 * The half hour under a finger on a plate's chart, which is `count` bars across `width`. A finger that
 * slides past an edge keeps the nearest bar. Null before the chart has been measured.
 */
export function slotAt(x: number, width: number, count: number): number | null {
  if (width <= 0 || count <= 0) return null
  return Math.min(count - 1, Math.max(0, Math.floor((x / width) * count)))
}

/** What a plate says for a half hour read off its chart: the time, and how full its trains are. */
export function readLine(s: Strings, slots: readonly string[], values: readonly (number | null)[], slot: number): string {
  const value = values[slot] ?? null
  return s.chartAt(slots[slot], value === null ? s.trainNone : s.verdicts[bandOf(value)])
}
