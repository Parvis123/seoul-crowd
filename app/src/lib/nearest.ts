import { kilometresBetween } from '@shared/model/geo'
import type { Station } from '@shared/model/station'

/** Whether a fix is good enough to pick a station by. With "Precise Location" off the phone gives a place kilometres wide, and the nearest station to that is a guess. */
export const nearEnough = (accuracyMetres: number | null, withinMetres = 1000) => accuracyMetres !== null && accuracyMetres <= withinMetres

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
