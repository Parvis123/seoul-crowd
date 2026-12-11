import type { Ahead } from '@shared/model/crowding'
import type { Strings } from '@shared/strings'

/**
 * What a plate says about the rest of the day, or null when it says nothing. The app leaves out
 * "Not crowded for the rest of the day.": under a verdict that is already not crowded it adds nothing,
 * and without it the plate is shorter. "Crowded until the last train." stays, because it tells a rider
 * that waiting will not help. After the last train there is nothing ahead to say.
 */
export function aheadLine(s: Strings, ahead: Ahead | null): string | null {
  if (!ahead || ahead.kind === 'staysClear') return null
  return 'at' in ahead ? s.ahead[ahead.kind](ahead.at) : s.ahead[ahead.kind]
}
