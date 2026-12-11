import type { Ahead } from '@shared/model/crowding'
import type { Strings } from '@shared/strings'

/**
 * What a plate says about the rest of the day. Every plate says something, "Not crowded for the rest of
 * the day." included, so every plate is the same height and nothing moves between stations. Null only
 * after the last train, when there is nothing ahead to say; the plate keeps the line's room then.
 */
export function aheadLine(s: Strings, ahead: Ahead | null): string | null {
  if (!ahead) return null
  return 'at' in ahead ? s.ahead[ahead.kind](ahead.at) : s.ahead[ahead.kind]
}
