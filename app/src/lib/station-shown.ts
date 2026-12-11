import type { TrainCrowding } from '@shared/model/crowding'
import type { Station, StationDirectory } from '@shared/model/station'

/**
 * The station the Trains screen shows. Only Lines 1 to 8 have train figures, so the station asked for
 * gives way, if it has none, to the reader's own, and failing that to the busiest. That last is also
 * what a first visit opens on, so the app answers before it asks. Null until the figures are in.
 */
export function stationShown({
  wanted,
  home,
  stations,
  crowding,
}: {
  /** The key of the station being looked at. */
  wanted: string | null
  /** The key of the reader's own station. */
  home: string | null
  stations: Pick<StationDirectory, 'get'> | null
  crowding: Pick<TrainCrowding, 'covers' | 'stations'> | null
}): Station | null {
  if (!stations || !crowding) return null
  const withFigures = (key: string | null) => {
    const found = stations.get(key ?? '')
    return found && crowding.covers(found) ? found : null
  }
  return withFigures(wanted) ?? withFigures(home) ?? crowding.stations[0] ?? null
}
