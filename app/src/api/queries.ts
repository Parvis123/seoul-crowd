import { useQuery } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'

import { type RawCrowdingFile, TrainCrowding } from '@shared/model/crowding'
import { Line } from '@shared/model/line'
import { PlaceDirectory, type RawPlaceFile } from '@shared/model/place'
import { type RawStationFile, StationDirectory } from '@shared/model/station'

import { getJson, keptJson } from './get-json'

const MINUTE = 60_000

// The same questions as site/src/api/queries.ts, asked through a fetch that keeps the last answer for offline.
//
// Each screen asks only for its own files: Trains for the stations and how full the
// trains are, Places for the crowd readings. Neither waits on the other.
//
// Each file is turned into its model inside the fetch, so the cache holds one built
// directory and every component that asks gets that same one. (A `select` would build
// a separate copy for each component, and two copies of a station are not equal.)

// The files start from the copy kept on the phone, when there is one, so the app opens on the
// figures at once and does not wait on a weak signal. That copy counts as old, so a fresh one is asked for
// straight away and takes its place when it comes.
const started = <T, R>(file: string, build: (raw: T) => R) => () => {
  const raw = keptJson<T>(file)
  return raw === undefined ? undefined : build(raw)
}

/** The crowd readings. The collector saves new ones every 20 minutes, so this checks every 5. */
export function usePlaces() {
  return useQuery({
    queryKey: ['places'],
    queryFn: async ({ signal }) => PlaceDirectory.fromFile(await getJson<RawPlaceFile>('weekly.json', signal)),
    staleTime: MINUTE,
    initialData: started<RawPlaceFile, PlaceDirectory>('weekly.json', (raw) => PlaceDirectory.fromFile(raw)),
    initialDataUpdatedAt: 0,
    refetchInterval: 5 * MINUTE,
  })
}

/** The stations: their names, lines and where they are. The file changes once a day. */
function useStations() {
  return useQuery({
    queryKey: ['stations'],
    queryFn: async ({ signal }) => StationDirectory.fromFile(await getJson<RawStationFile>('stations.json', signal)),
    staleTime: 6 * 60 * MINUTE,
    initialData: started<RawStationFile, StationDirectory>('stations.json', (raw) => StationDirectory.fromFile(raw)),
    initialDataUpdatedAt: 0,
  })
}

/** How full the trains are, by station. Seoul Metro's file changes a few times a year, so once fetched it is kept. */
export function useCrowding() {
  const stations = useStations()
  const file = useQuery({
    queryKey: ['crowding'],
    queryFn: ({ signal }) => getJson<RawCrowdingFile>('congestion.json', signal),
    staleTime: Infinity,
    gcTime: Infinity,
    initialData: started<RawCrowdingFile, RawCrowdingFile>('congestion.json', (raw) => raw),
    // A kept copy never goes stale by this file's rule, so it is checked once each time the app starts.
    refetchOnMount: 'always',
  })
  const crowding = useMemo(
    () =>
      file.data && stations.data
        ? new TrainCrowding(file.data, (n) => Line.all.find((line) => line.digit === String(n)) ?? null, (line, name) => stations.data.stationAt(line, name))
        : null,
    [file.data, stations.data],
  )
  // Asks for both files again, for a reader who pulls the screen down. It ends when both have answered, well or badly.
  const { refetch: refetchStations } = stations
  const { refetch: refetchFile } = file
  const refetch = useCallback(async () => void (await Promise.all([refetchStations(), refetchFile()])), [refetchStations, refetchFile])
  return { stations: stations.data ?? null, crowding, isError: stations.isError || file.isError, refetch }
}
