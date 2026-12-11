/**
 * The half hour VoiceOver moves to when a plate is swiped up or down: one on or one back from the half hour
 * last stepped to, or from the one it is now. It stops at the ends of the day. Outside service hours it
 * starts at the day's first half hour. A day with no figures has nowhere to go.
 */
export function stepSlot(stepped: number | null, now: number | null, count: number, by: 1 | -1): number | null {
  if (count <= 0) return null
  const from = stepped ?? now
  if (from === null) return 0
  return Math.min(count - 1, Math.max(0, from + by))
}
