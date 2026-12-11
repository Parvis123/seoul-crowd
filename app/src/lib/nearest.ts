import { kilometresBetween } from '@shared/model/geo'
import type { Station } from '@shared/model/station'

/** The station closest to `here`, or null when none is within `withinKm`: further than that, there is no station to offer. */
export function nearestStation(here: { lat: number; lng: number }, stations: readonly Station[], withinKm = 15): Station | null {
  let best: Station | null = null
  let least = withinKm
  for (const each of stations) {
    if (!each.location) continue
    const km = kilometresBetween(here, each.location)
    if (km < least) [best, least] = [each, km]
  }
  return best
}
