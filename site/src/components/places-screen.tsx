import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'

import { usePlaces } from '@/api/queries'
import { Headline } from '@/components/headline'
import { LevelBadge } from '@/components/level-badge'
import { LEVEL_DOT } from '@/components/level-colors'
import { LoadFailed } from '@/components/load-failed'
import { PlacesSkeleton } from '@/components/page-skeleton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useTitle } from '@/hooks/use-title'
import { openedPanel, setAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'
import { Place } from '@/model/place'

// The place panel is only needed once a place is opened, so it loads on its own.
const PlaceSheet = lazy(() => import('@/components/place-sheet').then((module) => ({ default: module.PlaceSheet })))

const PER_PAGE = 10

/** A place at this step is about as busy as it usually is, which is not worth a line in the table. */
const AS_USUAL = 2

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
 * The second screen: how crowded the city's busy places are right now, most
 * crowded first, ten at a time. The place in the address is open in a panel.
 */
export function PlacesScreen({ placeCode }: { placeCode: string | null }) {
  const { lang, s } = useLanguage()
  const { data: places, isError } = usePlaces()
  const [text, setText] = useState('')
  const [page, setPage] = useState(0)

  const open = places?.get(placeCode ?? '') ?? null
  useTitle(open?.name(lang))

  if (!places) return isError ? <LoadFailed /> : <PlacesSkeleton />

  // Opening a place adds a step to the browser's history, so Back closes its panel.
  const openPlace = (next: Place) => setAddress({ place: next.code }, { push: placeCode === null, panel: true })
  const closePlace = () => (openedPanel() ? window.history.back() : setAddress({ place: null }))

  const ranked = places.search(text).sort(Place.byCrowding)
  const pages = Math.max(1, Math.ceil(ranked.length / PER_PAGE))
  const current = Math.min(page, pages - 1)
  const shown = ranked.slice(current * PER_PAGE, (current + 1) * PER_PAGE)

  return (
    <div className="animate-in duration-500 fade-in">
      <div className="mt-8 sm:mt-10">
        <Headline places={places} />
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border bg-card">
        <div className="relative border-b transition-colors focus-within:bg-muted/40">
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
            className="h-12 rounded-none border-0 bg-transparent pr-4 pl-11 shadow-none focus-visible:ring-0 dark:bg-transparent [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <Table className="table-fixed">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">{s.colPlace}</TableHead>
              <TableHead className="w-48 max-sm:hidden">{s.colAhead}</TableHead>
              <TableHead className="w-36 px-4 text-right sm:w-40">{s.colNow}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((place) => (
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
                  {place.usualStep !== null && place.usualStep !== AS_USUAL && (
                    <span className="block text-sm text-muted-foreground">{s.usualWords[place.usualStep]}</span>
                  )}
                </TableCell>
                <TableCell className="max-sm:hidden">{place.forecast.length > 0 && <ForecastBars place={place} label={s.colAhead} />}</TableCell>
                <TableCell className="px-4 text-right">
                  <LevelBadge level={place.level} />
                </TableCell>
              </TableRow>
            ))}
            {shown.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                  {s.placeNone}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground tabular-nums">{s.pageOf(current + 1, pages, ranked.length)}</p>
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
      </div>

      <Suspense fallback={null}>
        <PlaceSheet place={open} onClose={closePlace} />
      </Suspense>
    </div>
  )
}
