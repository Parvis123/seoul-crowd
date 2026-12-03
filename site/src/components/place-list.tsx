import { useId } from 'react'

import { LevelBadge } from '@/components/level-badge'
import { formatPeople, useLanguage } from '@/lib/i18n'
import type { Place } from '@/model/place'

/**
 * A short list of places under a title: each with how many people are there
 * and its crowd level. The number has a column of its own where there is room,
 * and sits under the name on a phone. `note` says in a few words what the list
 * is ordered by, since two lists side by side are ordered by different things.
 */
export function PlaceList({
  title,
  note,
  places,
  onOpen,
  className = '',
}: {
  title: string
  note: string
  places: readonly Place[]
  onOpen: (place: Place) => void
  className?: string
}) {
  const { lang, s } = useLanguage()
  const heading = useId()
  return (
    <section aria-labelledby={heading} className={`overflow-hidden rounded-xl border bg-card ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b px-4 py-3">
        <h2 id={heading} className="font-medium">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{note}</p>
      </div>
      <ul className="divide-y">
        {places.map((place) => {
          const people = formatPeople(lang, place.people)
          return (
            <li key={place.code}>
              <button
                type="button"
                onClick={() => onOpen(place)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50 active:bg-muted/50"
              >
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium text-pretty break-keep">{place.name(lang)}</span>
                  <span className="block text-muted-foreground tabular-nums sm:hidden">{s.aboutPeople(people)}</span>
                </span>
                {/* Where the number stands alone, a screen reader still hears what it counts. */}
                <span className="tabular-nums max-sm:hidden">
                  <span aria-hidden="true">{people}</span>
                  <span className="sr-only">{s.aboutPeople(people)}</span>
                </span>
                <span className="flex shrink-0 justify-end sm:w-32">
                  <LevelBadge level={place.level} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
