import { CrowdLevel, Place, type PlaceDirectory } from '@shared/model/place'

/** What the sign is asked for while nothing is typed: every place, the places at one crowd level (by rank), or nothing. */
export type Listing = 'all' | number | null

/**
 * What the sign under the Seoul board lists, by the site's rules. A search looks through every place and
 * wins over a pressed count. A count lists the places at its level, most people first. New figures can
 * leave a level with nobody at it, and its count is then no longer pressed.
 */
export function placeListing(places: PlaceDirectory, text: string, listing: Listing): { listed: boolean; picked: CrowdLevel | null; ranked: Place[] } {
  const typed = text.trim() !== ''
  const atLevel = typed || typeof listing !== 'number' ? [] : places.at(CrowdLevel.all[listing])
  const picked = atLevel.length > 0 ? atLevel[0].level : null
  const listed = typed || listing === 'all' || picked !== null
  const ranked = picked ? atLevel : listed ? places.search(text).sort(Place.byCrowding) : []
  return { listed, picked, ranked }
}
