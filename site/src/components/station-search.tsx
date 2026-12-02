import { LocateFixed, Search } from 'lucide-react'
import { type KeyboardEvent, useId, useRef, useState } from 'react'
import { toast } from 'sonner'

import { LineBadge } from '@/components/line-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLanguage } from '@/lib/i18n'
import type { TrainCrowding } from '@/model/crowding'
import { kilometresBetween } from '@/model/geo'
import type { Station, StationDirectory } from '@/model/station'

/** Further than this from every station, the reader is not in Seoul. */
const NEARBY_KM = 15

/** A keyboard on screen covers half a phone, so the search only takes the focus by itself where there is a real one. */
const HAS_KEYBOARD = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches

/**
 * The station search, and the button that finds the nearest station instead.
 * As the page's `hero` it is the first thing on the first visit, with the
 * location button under it; above a station's trains the button tucks inside.
 * It can be typed into before the figures arrive, and answers once they have.
 */
export function StationSearch({
  stations,
  crowding,
  hero,
  onChoose,
}: {
  stations: StationDirectory | null
  crowding: TrainCrowding | null
  hero: boolean
  onChoose: (station: Station) => void
}) {
  const { lang, s } = useLanguage()
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()

  // Only stations with train figures can be opened, so only those are found.
  const searched = stations !== null && crowding !== null && text.trim() !== ''
  const matches = searched ? stations.search(text, { among: (station) => crowding.covers(station) }) : []
  const picked = Math.min(active, matches.length - 1)

  const choose = (next: Station) => {
    setText('')
    setActive(0)
    input.current?.blur() // puts a phone's keyboard away, so the answer is not hidden behind it
    onChoose(next)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return setText('')
    if (!matches.length || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return
    event.preventDefault()
    setActive((picked + (event.key === 'ArrowDown' ? 1 : matches.length - 1)) % matches.length)
  }

  const nearest = () => {
    if (!crowding) return
    if (!('geolocation' in navigator)) return void toast.error(s.nearFailed)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const here = { lat: coords.latitude, lng: coords.longitude }
        const [closest] = crowding.stations
          .flatMap((each) => (each.location ? [{ each, km: kilometresBetween(here, each.location) }] : []))
          .sort((a, b) => a.km - b.km)
        if (closest && closest.km < NEARBY_KM) choose(closest.each)
        else toast.info(s.nearFar)
      },
      (error) => toast.error(error.code === error.PERMISSION_DENIED ? s.nearDenied : s.nearFailed),
      { timeout: 10_000, maximumAge: 60_000 },
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3">
      <form
        className="relative w-full"
        onSubmit={(event) => {
          event.preventDefault()
          if (matches[picked]) choose(matches[picked])
        }}
      >
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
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
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={matches.length ? `${listId}-${picked}` : undefined}
          autoFocus={hero && HAS_KEYBOARD}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          className={`h-14 rounded-xl pl-12 text-lg md:text-lg ${hero ? '' : 'pr-14'}`}
        />
        {!hero && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={nearest}
            aria-label={s.pickNearest}
            title={s.pickNearest}
            // Centred with margins, not a transform: a button's pressed state is a transform too, and the two would fight.
            className="absolute inset-y-0 right-2 my-auto size-10"
          >
            <LocateFixed />
          </Button>
        )}
        {searched && (
          <div className="absolute inset-x-0 top-full z-10 mt-1 rounded-lg border bg-popover p-1 text-left shadow-md">
            <ul id={listId} role="listbox" aria-label={s.pickSearch}>
              {matches.map((each, index) => (
                <li
                  key={each.key}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === picked}
                  onClick={() => choose(each)}
                  onPointerMove={() => setActive(index)}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-3 active:bg-accent aria-selected:bg-accent sm:py-2"
                >
                  <span className="truncate">{each.name(lang)}</span>
                  <span className="flex shrink-0 gap-1">
                    {each.lines.map((line) => (
                      <LineBadge key={line.id} line={line} />
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            {matches.length === 0 && (
              <p role="status" className="px-3 py-3 text-muted-foreground sm:py-2">
                {s.pickNone}
              </p>
            )}
          </div>
        )}
      </form>
      {hero && (
        <Button variant="ghost" onClick={nearest} disabled={!crowding} className="h-10 px-3">
          <LocateFixed />
          {s.pickNearest}
        </Button>
      )}
    </div>
  )
}
