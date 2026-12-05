import { ChevronRight } from 'lucide-react'
import { useId } from 'react'

import { PLATE_TITLE } from '@/components/headline-style'
import { LEVEL_DOT } from '@/components/level-colors'
import { formatPeople, useLanguage } from '@/lib/i18n'
import type { Place } from '@/model/place'

/**
 * A short list of places on a sign plate: each with how many people are there
 * and its crowd level, and a chevron to say the row opens the place. `note` says in a few words what the list is ordered by,
 * since two lists side by side are ordered by different things.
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
    <article aria-labelledby={heading} className={`flex flex-col rounded-lg bg-plate px-4 pt-4 pb-1 text-plate-foreground ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 pb-3">
        <h2 id={heading} className={PLATE_TITLE}>
          {title}
        </h2>
        <p className="text-sm leading-[18px] text-plate-quiet">{note}</p>
      </div>
      <ul className="flex flex-col">
        {places.map((place) => (
          <li key={place.code}>
            <button
              type="button"
              onClick={() => onOpen(place)}
              className="group flex min-h-[58px] w-full cursor-pointer items-center justify-between gap-3 border-t border-plate-rule py-[9px] text-left outline-none transition-opacity focus-visible:ring-[3px] focus-visible:ring-plate-quiet active:opacity-75"
            >
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="line-clamp-2 text-base leading-[21px] font-semibold text-pretty break-keep">{place.name(lang)}</span>
                <span className="text-[13px] leading-[17px] text-plate-quiet tabular-nums">{s.aboutPeople(formatPeople(lang, place.people))}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-sm leading-[18px] font-semibold whitespace-nowrap">
                {/* The type rides high in its line, so a mark centred on the line looks low. It goes up to meet the word. */}
                <span className={`size-2.5 -translate-y-px rounded-full ko:-translate-y-0.5 ${LEVEL_DOT[place.level.rank]}`} aria-hidden="true" />
                {s.levels[place.level.korean] ?? place.level.korean}
                <ChevronRight className="-mr-1 size-4 -translate-y-px text-plate-quiet transition-colors ko:-translate-y-0.5 group-hover:text-plate-foreground group-focus-visible:text-plate-foreground" strokeWidth={2.4} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </article>
  )
}
