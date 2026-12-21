type Heading = 'on' | 'back'

/** What a plate needs of the stations to find its next stop. The real directory fits it. */
interface Stops<L, S> {
  neighbours(line: L, station: S): { back: string | null; on: string | null } | null
  stopToward(line: L, station: S, toward: string): string | null
  stationAt(line: L, name: string): S | null
}

/**
 * The station a plate's trains reach next: the first stop of a branch or a loop, otherwise the neighbour on
 * the side they go. Null at the end of a line, and for a stop the app has no figures for.
 */
export function nextStop<L, S>(outlook: { line: L; heading: Heading; toward: string | null }, station: S, stations: Stops<L, S>, opens: (station: S) => boolean): S | null {
  const name = outlook.toward ? stations.stopToward(outlook.line, station, outlook.toward) : (stations.neighbours(outlook.line, station)?.[outlook.heading] ?? null)
  const there = name ? stations.stationAt(outlook.line, name) : null
  return there && opens(there) ? there : null
}
