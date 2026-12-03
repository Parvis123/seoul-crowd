import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'

import { usePlaces } from '@/api/queries'
import { Headline } from '@/components/headline'
import { LevelBadge } from '@/components/level-badge'
import { LEVEL_DOT } from '@/components/level-colors'
import { LoadFailed } from '@/components/load-failed'
import { PlacesSkeleton } from '@/components/page-skeleton'
import { PlaceList } from '@/components/place-list'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useTitle } from '@/hooks/use-title'
import { openedPanel, setAddress } from '@/lib/address'
import { formatPeople, useLanguage } from '@/lib/i18n'
import { Place } from '@/model/place'

// The place panel is only needed once a place is opened, so it loads on its own.
const PlaceSheet = lazy(() => import('@/components/place-sheet').then((module) => ({ default: module.PlaceSheet })))

/** How many places each of the two short lists names. */
const LIST_SIZE = 5

/** How many rows of the full table show at a time. */
const PER_PAGE = 10

/** The next 12 hours in small: one bar an hour, as tall as the people expected and coloured by crowd level. */
function ForecastBars({ place, label }: { place: Place; label: string }) {
  const top = Math.max(1, ...place.forecast.map((hour) => hour.people))
  return (
    <div role="img" aria-label={label} className="flex h-8 w-36 items-end gap-0.5">
      {place.forecast.map((hour) => (
        <span key={hour.time} className={`flex-1 rounded-t-[2px] ${LEVEL_DOT[hour.level.rank]}`} style={{ height: `${Math.max(8, (hour.people / top) * 100)}%` }} />
      ))}
    </div>
  )
}

/**
 * The second screen: how crowded the city's busy places are right now.
 *
 * Two short lists answer two different questions, and sit side by side so
 * nobody takes one for the other: which places are most crowded for
 * themselves, and which hold the most people. The city's crowd level sets a
 * place against its own usual peak, so a small park can be crowded with a few
 * thousand people while a district holding twenty times as many is not.
 *
 * Every place is one search away, and the whole table opens from the search
 * bar. The place in the address is open in a panel.
 */
export function PlacesScreen({ placeCode }: { placeCode: string | null }) {
  const { lang, s } = useLanguage()
  const { data: places, isError } = usePlaces()
  const [text, setText] = useState('')
  const [all, setAll] = useState(false)
  const [page, setPage] = useState(0)

  const open = places?.get(placeCode ?? '') ?? null
  useTitle(open?.name(lang))

  if (!places) return isError ? <LoadFailed /> : <PlacesSkeleton />

  // Opening a place adds a step to the browser's history, so Back closes its panel.
  const openPlace = (next: Place) => setAddress({ place: next.code }, { push: placeCode === null, panel: true })
  const closePlace = () => (openedPanel() ? window.history.back() : setAddress({ place: null }))

  const crowded = places.mostCrowded(LIST_SIZE)
  const count = places.places.length

  // The table shows once someone searches or asks for every place.
  const listed = all || text.trim() !== ''
  const ranked = listed ? places.search(text).sort(Place.byCrowding) : []
  const pages = Math.max(1, Math.ceil(ranked.length / PER_PAGE))
  const current = Math.min(page, pages - 1)
  const shown = ranked.slice(current * PER_PAGE, (current + 1) * PER_PAGE)

  return (
    <div className="animate-in duration-500 fade-in">
      <div className="mt-8 sm:mt-10">
        <Headline places={places} />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {/* Late at night nowhere is more than relaxed, and a list of nothing is left out. */}
        {crowded.length > 0 && <PlaceList title={s.listCrowded} note={s.listCrowdedNote} places={crowded} onOpen={openPlace} />}
        <PlaceList title={s.listPeople} note={s.listPeopleNote} places={places.mostPeople(LIST_SIZE)} onOpen={openPlace} className="only:lg:col-span-2" />
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border bg-card">
        <div className={`relative transition-colors focus-within:bg-muted/40 ${listed ? 'border-b' : ''}`}>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setPage(0)
            }}
            placeholder={s.placeSearch}
            aria-label={s.placeSearch}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            className="h-12 rounded-none border-0 bg-transparent pr-24 pl-11 shadow-none focus-visible:ring-0 min-[380px]:pr-40 dark:bg-transparent [&::-webkit-search-cancel-button]:hidden"
          />
          <Button
            variant="ghost"
            aria-expanded={all}
            onClick={() => {
              setAll(!all)
              setPage(0)
            }}
            className="absolute inset-y-0 right-1.5 my-auto h-9 gap-1 px-2.5 text-muted-foreground"
          >
            {/* The narrowest phones have room for the search or the full label, not both. */}
            <span className="min-[380px]:hidden">{s.allPlacesShort(count)}</span>
            <span className="max-[379px]:hidden">{s.allPlaces(count)}</span>
            <ChevronRight className={`transition-transform duration-200 motion-reduce:transition-none ${all ? 'rotate-90' : ''}`} />
          </Button>
        </div>
        {/* A search that finds nothing says so in a line of its own. An empty table would only show its headings. */}
        {listed && ranked.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted-foreground">{s.placeNone}</p>}
        {ranked.length > 0 && (
          <Table className="table-fixed">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4">{s.colPlace}</TableHead>
                <TableHead className="w-48 max-sm:hidden">{s.colAhead}</TableHead>
                <TableHead className="w-24 text-right max-sm:hidden">{s.colPeople}</TableHead>
                <TableHead className="w-36 pr-4 pl-0 text-right sm:w-40">{s.colNow}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((place) => {
                const people = formatPeople(lang, place.people)
                return (
                  <TableRow
                    key={place.code}
                    tabIndex={0}
                    onClick={() => openPlace(place)}
                    onKeyDown={(event) => {
                      if (event.key !== 'Enter' && event.key !== ' ') return
                      event.preventDefault()
                      openPlace(place)
                    }}
                    className="cursor-pointer focus-visible:bg-muted/50 focus-visible:outline-none active:bg-muted/50"
                  >
                    <TableCell className="px-4 py-3.5 whitespace-normal">
                      <span className="line-clamp-2 font-medium text-pretty break-keep">{place.name(lang)}</span>
                      <span className="block text-muted-foreground tabular-nums sm:hidden">{s.aboutPeople(people)}</span>
                    </TableCell>
                    <TableCell className="max-sm:hidden">{place.forecast.length > 0 && <ForecastBars place={place} label={s.colAhead} />}</TableCell>
                    <TableCell className="text-right tabular-nums max-sm:hidden">{people}</TableCell>
                    <TableCell className="pr-4 pl-0 text-right">
                      <LevelBadge level={place.level} />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {ranked.length > 0 && (
        <div className="mt-4 flex min-h-8 items-center justify-between gap-3 max-sm:min-h-10">
          <p className="text-sm text-muted-foreground tabular-nums">{s.pageOf(current + 1, pages, ranked.length)}</p>
          {/* A list that fits on one page has nowhere to turn to. */}
          {pages > 1 && (
            <div className="flex gap-2">
              <Button variant="outline" disabled={current === 0} onClick={() => setPage(current - 1)} className="max-sm:size-10">
                <ChevronLeft />
                <span className="max-sm:sr-only">{s.pagePrevious}</span>
              </Button>
              <Button variant="outline" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className="max-sm:size-10">
                <span className="max-sm:sr-only">{s.pageNext}</span>
                <ChevronRight />
              </Button>
            </div>
          )}
        </div>
      )}

      <Suspense fallback={null}>
        <PlaceSheet place={open} onClose={closePlace} />
      </Suspense>
    </div>
  )
}
