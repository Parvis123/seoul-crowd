import { useId } from 'react'

import { PLATE_TITLE } from '@/components/headline-style'
import { PlaceRow } from '@/components/place-row'
import type { Place } from '@shared/model/place'

/**
 * A short list of places on a sign plate. `note` is a sentence under the title
 * saying what the list is ranked by, since two lists side by side are ranked
 * by different things. With `byPeople` that is the headcount, and each row
 * ends in its number.
 */
export function PlaceList({
  title,
  note,
  places,
  onOpen,
  byPeople = false,
  className = '',
}: {
  title: string
  note: string
  places: readonly Place[]
  onOpen: (place: Place) => void
  byPeople?: boolean
  className?: string
}) {
  const heading = useId()
  return (
    <article aria-labelledby={heading} className={`flex flex-col rounded-lg bg-plate px-4 pt-4 pb-1 text-plate-foreground ${className}`}>
      <div className="pb-3">
        <h2 id={heading} className={PLATE_TITLE}>
          {title}
        </h2>
        <p className="mt-1 text-sm leading-[18px] break-keep text-plate-quiet">{note}</p>
      </div>
      <ul className="flex flex-col">
        {places.map((place) => (
          <li key={place.code} className="border-t border-plate-rule">
            <PlaceRow place={place} onOpen={onOpen} byPeople={byPeople} />
          </li>
        ))}
      </ul>
    </article>
  )
}
