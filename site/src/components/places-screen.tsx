import { ChevronRight, Search, X } from 'lucide-react'
import { Suspense, lazy, useId, useRef, useState } from 'react'

import { usePlaces } from '@/api/queries'
import { LoadFailed } from '@/components/load-failed'
import { PlacesSkeleton } from '@/components/page-skeleton'
import { PlaceList } from '@/components/place-list'
import { PlaceRow } from '@/components/place-row'
import { ReadingStamp } from '@/components/reading-stamp'
import { SeoulBoard } from '@/components/seoul-board'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTitle } from '@/hooks/use-title'
import { openedPanel, setAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'
import type { Place } from '@shared/model/place'
import { type Listing, placeListing } from '@shared/view/place-listing'

// The place panel is only needed once a place is opened, so it loads on its own.
const PlaceSheet = lazy(() => import('@/components/place-sheet').then((module) => ({ default: module.PlaceSheet })))

/** How many places each of the two short lists names. */
const LIST_SIZE = 5

/**
 * The second screen: how crowded the city's busy places are right now.
 *
 * Two short lists answer two different questions: which places are most
 * crowded for themselves, and which hold the most people. The city's crowd
 * level sets a place against its own usual peak, so a small park can be crowded
 * with a few thousand people while a district holding twenty times as many is not.
 *
 * Every place is one search away, from the foot of the Seoul board. What it
 * finds, or every place, is listed in the board's own colours, joined to its
 * foot. A count on the board is a key to the same sign: it lists the places at
 * that level, most people first. While the sign is out it has the screen to
 * itself: the two lists and the time of the reading step aside, so nothing
 * under it moves as it grows and shrinks. The place in the address is open in a panel.
 *
 * It has no headline: the first list gives the same answer, with four more.
 */
export function PlacesScreen({ placeCode }: { placeCode: string | null }) {
  const { lang, s } = useLanguage()
  const { data: places, isError } = usePlaces()
  const [text, setText] = useState('')
  const [listing, setListing] = useState<Listing>(null)
  const field = useRef<HTMLInputElement>(null)
  // What opened the place panel, so closing it can put the focus back.
  const opener = useRef<HTMLElement | null>(null)
  const sign = useId()

  const open = places?.get(placeCode ?? '') ?? null
  useTitle(open?.name(lang))

  if (!places) return isError ? <LoadFailed /> : <PlacesSkeleton />

  // Opening a place adds a step to the browser's history, so Back closes its panel.
  const openPlace = (next: Place) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setAddress({ place: next.code }, { push: placeCode === null, panel: true })
  }
  const closePlace = () => (openedPanel() ? window.history.back() : setAddress({ place: null }))

  const crowded = places.mostCrowded(LIST_SIZE)
  const count = places.places.length

  // The sign shows once someone searches, asks for every place or presses a count. A search looks through every place.
  const all = listing === 'all'
  const { listed, picked, ranked } = placeListing(places, text, listing)

  return (
    <div className="animate-in duration-500 fade-in motion-reduce:animate-none">
      <SeoulBoard
        places={places}
        picked={picked}
        // A count pressed twice lets go. Pressing one clears the search, which would otherwise keep the sign.
        onPick={(level) => {
          setListing(picked === level ? null : level.rank)
          setText('')
        }}
        controls={listed ? sign : undefined}
        joined={listed}
      >
        <div className="relative border-t">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2" aria-hidden="true" />
          <Input
            ref={field}
            type="search"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              // Typing lets go of a pressed count. The full list, if open, is still there when the search is cleared.
              if (event.target.value.trim() !== '' && !all) setListing(null)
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
              aria-controls={listed ? sign : undefined}
              // The narrowest phones show the label without its noun. A screen reader gets it whole.
              aria-label={s.allPlaces(count)}
              onClick={() => setListing(all ? null : 'all')}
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

      {/* What the list holds now, said to a screen reader each time a search, the full list or a count changes it. */}
      <p role="status" className="sr-only">
        {listed ? (ranked.length > 0 ? s.placeCount(ranked.length) : s.placeNone) : ''}
      </p>

      {listed ? (
        // The room it keeps is most of a screen's worth, so a short list leaves the page as long as it was.
        <div className="min-h-[70svh]">
          <div id={sign} className="rounded-b-lg border bg-card px-4">
            {ranked.length === 0 ? (
              // A search that finds nothing says so in a line of its own.
              <p className="py-8 text-center text-sm leading-5 break-keep text-muted-foreground">{s.placeNone}</p>
            ) : (
              <>
                <ul className="flex flex-col">
                  {ranked.map((place) => (
                    <li key={place.code} className="border-t first:border-t-0">
                      <PlaceRow place={place} onOpen={openPlace} onBoard />
                    </li>
                  ))}
                </ul>
                <p className="flex min-h-12 items-center border-t text-[13px] leading-[17px] text-muted-foreground tabular-nums">{s.placeCount(ranked.length)}</p>
              </>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-5">
            <ReadingStamp readAt={places.readAt} clock={places.newestClock} centred />
          </div>
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            {/* Late at night nowhere is more than relaxed, and a list of nothing is left out. */}
            {crowded.length > 0 && <PlaceList title={s.listCrowded} note={s.listCrowdedNote} places={crowded} onOpen={openPlace} />}
            <PlaceList title={s.listPeople} note={s.listPeopleNote} places={places.mostPeople(LIST_SIZE)} onOpen={openPlace} byPeople className="only:lg:col-span-2" />
          </div>
        </>
      )}

      <Suspense fallback={null}>
        <PlaceSheet place={open} onClose={closePlace} returnTo={opener} />
      </Suspense>
    </div>
  )
}
