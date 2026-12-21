import { LocateFixed, Search, X } from 'lucide-react'
import { type KeyboardEvent, useId, useRef, useState } from 'react'
import { toast } from 'sonner'

import { LineBadge } from '@/components/line-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLanguage } from '@/lib/i18n'
import type { TrainCrowding } from '@shared/model/crowding'
import { kilometresBetween } from '@shared/model/geo'
import type { Station, StationDirectory } from '@shared/model/station'

/** Further than this from every station with figures, there is no station to offer. */
const NEARBY_KM = 15

/** The key at the end of the search's row: the nearest station, or with something typed the way back. */
const END_KEY = 'absolute inset-y-0 right-[5px] my-auto size-11'

/**
 * The way to any other station, in two parts that belong to a station's name
 * board. `foot` is the board's last row: the search, with the key that finds
 * the nearest station beside it, where the Seoul board on Places has its own
 * search. `sign` is what the search finds, in the board's own colours, so it
 * reads as the board opening downward. The screen lays it over the plates.
 * While it shows, `joined` is true and the board's foot is square.
 */
export function useStationSearch({
  stations,
  crowding,
  onChoose,
}: {
  stations: StationDirectory | null
  crowding: TrainCrowding | null
  onChoose: (station: Station) => void
}) {
  const { lang, s } = useLanguage()
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const [locating, setLocating] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()

  // Only stations with train figures can be opened, so only those are found.
  const searched = stations !== null && crowding !== null && text.trim() !== ''
  const matches = searched ? stations.search(text, { among: (station) => crowding.covers(station) }) : []
  const picked = Math.min(active, matches.length - 1)

  const clear = () => {
    setText('')
    setActive(0)
  }

  const choose = (next: Station) => {
    clear()
    input.current?.blur() // puts a phone's keyboard away, so the answer is not hidden behind it
    onChoose(next)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return clear()
    if (!matches.length || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return
    event.preventDefault()
    setActive((picked + (event.key === 'ArrowDown' ? 1 : matches.length - 1)) % matches.length)
  }

  const nearest = () => {
    // A second press while the first is still looking would only ask twice.
    if (!crowding || locating) return
    if (!('geolocation' in navigator)) return void toast.error(s.nearFailed)
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false)
        const here = { lat: coords.latitude, lng: coords.longitude }
        const [closest] = crowding.stations
          .flatMap((each) => (each.location ? [{ each, km: kilometresBetween(here, each.location) }] : []))
          .sort((a, b) => a.km - b.km)
        if (closest && closest.km < NEARBY_KM) choose(closest.each)
        else toast.info(s.nearFar)
      },
      (error) => {
        setLocating(false)
        toast.error(error.code === error.PERMISSION_DENIED ? s.nearDenied : s.nearFailed)
      },
      { timeout: 10_000, maximumAge: 60_000 },
    )
  }

  const foot = (
    <form
      className="relative mt-2.5 border-t"
      onSubmit={(event) => {
        event.preventDefault()
        if (matches[picked]) choose(matches[picked])
      }}
    >
      {/* What the search found, said to a screen reader each time it changes. */}
      <p role="status" className="sr-only">
        {searched ? (matches.length ? s.pickFound(matches.length) : s.pickNone) : ''}
      </p>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2" aria-hidden="true" />
      <Input
        ref={input}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setActive(0)
        }}
        onKeyDown={onKeyDown}
        placeholder={s.pickSearch}
        aria-label={s.pickSearch}
        role="combobox"
        aria-expanded={matches.length > 0}
        // The list is only there while something is found, so only then is there anything to point at.
        aria-controls={matches.length ? listId : undefined}
        aria-autocomplete="list"
        aria-activedescendant={matches.length ? `${listId}-${picked}` : undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        className="h-[54px] rounded-none border-0 bg-transparent pr-14 pl-11 text-base shadow-none focus-visible:ring-ring focus-visible:ring-inset md:text-base ko:pt-1.5 dark:bg-transparent"
      />
      {text ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={s.placeSearchClear}
          onClick={() => {
            clear()
            input.current?.focus()
          }}
          className={END_KEY}
        >
          <X />
        </Button>
      ) : (
        // Still in reach of the keyboard while it looks, so the focus is not lost. It says it is busy instead.
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={s.pickNearest}
          title={s.pickNearest}
          aria-busy={locating}
          aria-disabled={locating}
          disabled={!crowding}
          onClick={nearest}
          className={`${END_KEY} aria-busy:opacity-50`}
        >
          <LocateFixed className="size-5" />
        </Button>
      )}
    </form>
  )

  const sign = searched && (
    <div className="overflow-hidden rounded-b-lg border bg-card shadow-[0_14px_20px_rgb(0_0_0/0.25)]">
      {matches.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm leading-5 break-keep text-muted-foreground">{s.pickNone}</p>
      ) : (
        <ul id={listId} role="listbox" aria-label={s.pickSearch} className="flex flex-col">
          {matches.map((each, index) => (
            <li
              key={each.key}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === picked}
              onClick={() => choose(each)}
              onPointerMove={() => setActive(index)}
              className="cursor-pointer px-4 active:bg-border aria-selected:bg-muted"
            >
              {/* The rule between rows stops short of the sign's edges. The row's own ground runs to them. */}
              <span className="flex min-h-12 items-center justify-between gap-3 border-t font-semibold [li:first-child>&]:border-t-transparent">
                <span className="truncate">{each.name(lang)}</span>
                {/* Only the lines the site has figures for: a mark here promises a plate on the station's screen. */}
                <span className="flex shrink-0 gap-1.5">
                  {(crowding?.covered(each) ?? []).map((line) => (
                    <LineBadge key={line.id} line={line} />
                  ))}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )

  return { foot, sign, joined: searched }
}
