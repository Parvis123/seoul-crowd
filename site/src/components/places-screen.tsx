import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { Suspense, lazy, useRef, useState } from 'react'

import { usePlaces } from '@/api/queries'
import { Headline } from '@/components/headline'
import { LoadFailed } from '@/components/load-failed'
import { PlacesSkeleton } from '@/components/page-skeleton'
import { PlaceList } from '@/components/place-list'
import { PLACE_COLUMNS, PlaceRow } from '@/components/place-row'
import { SeoulBoard } from '@/components/seoul-board'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTitle } from '@/hooks/use-title'
import { openedPanel, setAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'
import { Place } from '@/model/place'

// The place panel is only needed once a place is opened, so it loads on its own.
const PlaceSheet = lazy(() => import('@/components/place-sheet').then((module) => ({ default: module.PlaceSheet })))

/** How many places each of the two short lists names. */
const LIST_SIZE = 5

/** How many rows of the full table show at a time. */
const PER_PAGE = 10

/** A key that turns the list's page, on the sign. */
const PAGE_KEY = 'h-11 border-plate-rule px-3 max-sm:w-11 max-sm:px-0'

/**
 * The second screen: how crowded the city's busy places are right now.
 *
 * Two short lists answer two different questions, and sit side by side so
 * nobody takes one for the other: which places are most crowded for
 * themselves, and which hold the most people. The city's crowd level sets a
 * place against its own usual peak, so a small park can be crowded with a few
 * thousand people while a district holding twenty times as many is not.
 *
 * Every place is one search away. The search is the foot of the Seoul board,
 * where a station's board has "Change station". What it finds, or every
 * place, is listed on a dark sign joined to the board's foot: the board says
 * where, the sign gives the readings. The place in the address is open in a panel.
 */
export function PlacesScreen({ placeCode }: { placeCode: string | null }) {
  const { lang, s } = useLanguage()
  const { data: places, isError } = usePlaces()
  const [text, setText] = useState('')
  const [all, setAll] = useState(false)
  const [page, setPage] = useState(0)
  const field = useRef<HTMLInputElement>(null)

  const open = places?.get(placeCode ?? '') ?? null
  useTitle(open?.name(lang))

  if (!places) return isError ? <LoadFailed /> : <PlacesSkeleton />

  // Opening a place adds a step to the browser's history, so Back closes its panel.
  const openPlace = (next: Place) => setAddress({ place: next.code }, { push: placeCode === null, panel: true })
  const closePlace = () => (openedPanel() ? window.history.back() : setAddress({ place: null }))

  const crowded = places.mostCrowded(LIST_SIZE)
  const count = places.places.length

  // The sign shows once someone searches or asks for every place.
  const listed = all || text.trim() !== ''
  const ranked = listed ? places.search(text).sort(Place.byCrowding) : []
  const pages = Math.max(1, Math.ceil(ranked.length / PER_PAGE))
  const current = Math.min(page, pages - 1)
  const shown = ranked.slice(current * PER_PAGE, (current + 1) * PER_PAGE)

  return (
    <div className="mt-[18px] animate-in duration-500 fade-in sm:mt-10">
      <SeoulBoard places={places} joined={listed}>
        <div className="relative border-t">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2" aria-hidden="true" />
          <Input
            ref={field}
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
            className={`h-[54px] rounded-none border-0 bg-transparent pl-11 text-base shadow-none focus-visible:ring-ring focus-visible:ring-inset md:text-base ko:pt-1.5 dark:bg-transparent [&::-webkit-search-cancel-button]:hidden ${text ? 'pr-14' : 'pr-24 min-[380px]:pr-40'}`}
          />
          {text ? (
            // With something typed the list is the search's, so the way to every place gives its spot to the way back.
            <Button
              variant="ghost"
              size="icon"
              aria-label={s.placeSearchClear}
              onClick={() => {
                setText('')
                setPage(0)
                field.current?.focus()
              }}
              className="absolute inset-y-0 right-[5px] my-auto size-11"
            >
              <X />
            </Button>
          ) : (
            <Button
              variant="ghost"
              aria-expanded={all}
              onClick={() => {
                setAll(!all)
                setPage(0)
              }}
              className="absolute inset-y-0 right-[5px] my-auto h-11 gap-0.5 pr-1.5 pl-2.5 text-sm font-semibold"
            >
              {/* The narrowest phones have room for the search or the full label, not both. The label sits on the search text's line. */}
              <span className="translate-y-px min-[380px]:hidden ko:translate-y-0.5">{s.allPlacesShort(count)}</span>
              <span className="translate-y-px max-[379px]:hidden ko:translate-y-0.5">{s.allPlaces(count)}</span>
              <ChevronRight className={`transition-transform duration-200 motion-reduce:transition-none ${all ? 'rotate-90' : ''}`} />
            </Button>
          )}
        </div>
      </SeoulBoard>

      {listed && (
        <div className="on-plate rounded-b-lg bg-plate px-4">
          {ranked.length === 0 ? (
            // A search that finds nothing says so in a line of its own.
            <p className="py-8 text-center text-sm text-plate-quiet">{s.placeNone}</p>
          ) : (
            <>
              {/* The columns' names, where there is room for columns. A row says the same to a screen reader by itself. */}
              <div className={`pt-3 pb-2 text-xs leading-[15px] text-plate-quiet max-sm:hidden ${PLACE_COLUMNS}`} aria-hidden="true">
                <span>{s.colPlace}</span>
                <span>{s.colAhead}</span>
                <span className="text-right">{s.colPeople}</span>
                <span className="text-right">{s.colNow}</span>
              </div>
              <ul className="flex flex-col">
                {shown.map((place) => (
                  <li key={place.code} className="border-t border-plate-rule max-sm:first:border-t-0">
                    <PlaceRow place={place} onOpen={openPlace} columns />
                  </li>
                ))}
              </ul>
              <div className="flex min-h-12 items-center justify-between gap-3 border-t border-plate-rule py-2.5">
                <p className="text-[13px] leading-[17px] text-plate-quiet tabular-nums">{s.pageOf(current + 1, pages, ranked.length)}</p>
                {/* A list that fits on one page has nowhere to turn to. */}
                {pages > 1 && (
                  <div className="flex gap-2">
                    <Button variant="ghost" disabled={current === 0} onClick={() => setPage(current - 1)} className={PAGE_KEY}>
                      <ChevronLeft />
                      <span className="max-sm:sr-only">{s.pagePrevious}</span>
                    </Button>
                    <Button variant="ghost" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className={PAGE_KEY}>
                      <span className="max-sm:sr-only">{s.pageNext}</span>
                      <ChevronRight />
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      <div className="mt-7">
        <Headline places={places} />
      </div>

      <div className="mt-[22px] grid gap-3 lg:grid-cols-2">
        {/* Late at night nowhere is more than relaxed, and a list of nothing is left out. */}
        {crowded.length > 0 && <PlaceList title={s.listCrowded} note={s.listCrowdedNote} places={crowded} onOpen={openPlace} />}
        <PlaceList title={s.listPeople} note={s.listPeopleNote} places={places.mostPeople(LIST_SIZE)} onOpen={openPlace} className="only:lg:col-span-2" />
      </div>

      <Suspense fallback={null}>
        <PlaceSheet place={open} onClose={closePlace} />
      </Suspense>
    </div>
  )
}
