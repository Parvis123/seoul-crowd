import { useId } from 'react'

import { PLATE_TITLE } from '@/components/headline-style'
import { PlaceRow } from '@/components/place-row'
import type { Place } from '@/model/place'

/**
 * A short list of places on a sign plate. `note` says in a few words what the
 * list is ordered by, since two lists side by side are ordered by different things.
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
  const heading = useId()
  return (
    <article aria-labelledby={heading} className={`flex flex-col rounded-lg bg-plate px-4 pt-4 pb-1 text-plate-foreground ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 pb-3">
        <h2 id={heading} className={PLATE_TITLE}>
          {title}
        </h2>
        <p className="text-sm leading-[18px] text-plate-quiet">{note}</p>
      </div>
      <ul className="flex flex-col">
        {places.map((place) => (
          <li key={place.code} className="border-t border-plate-rule">
            <PlaceRow place={place} onOpen={onOpen} />
          </li>
        ))}
      </ul>
    </article>
  )
}
