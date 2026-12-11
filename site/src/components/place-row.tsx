import { ChevronRight } from 'lucide-react'

import { LEVEL_DOT } from '@/components/level-colors'
import { formatPeople, useLanguage } from '@/lib/i18n'
import type { Place } from '@shared/model/place'

/** With room, a row of the full list sets the next 12 hours and the headcount in columns of their own. The headings above the rows share these. */
export const PLACE_COLUMNS = 'sm:grid sm:grid-cols-[minmax(0,1fr)_9rem_5rem_10rem] sm:gap-4 md:gap-6'

/** The next 12 hours in small: one bar an hour, as tall as the people expected and coloured by crowd level. */
function ForecastBars({ place }: { place: Place }) {
  const top = Math.max(1, ...place.forecast.map((hour) => hour.people))
  return (
    <span className="flex h-8 items-end gap-0.5">
      {place.forecast.map((hour) => (
        <span key={hour.time} className={`flex-1 rounded-t-[2px] ${LEVEL_DOT[hour.level.rank]}`} style={{ height: `${Math.max(8, (hour.people / top) * 100)}%` }} />
      ))}
    </span>
  )
}

/**
 * A place as a row on a sign: its name and how many people are there, its
 * crowd level, and a chevron to say the row opens the place. With `columns`,
 * a wide screen adds the next 12 hours and gives the headcount a column.
 * With `byPeople` the row is in a list ranked by headcount, so it ends in the
 * number and the level sits under the name: a row ends in what its list goes by.
 * The rule above a row belongs to the list it is in.
 */
export function PlaceRow({
  place,
  onOpen,
  columns = false,
  byPeople = false,
}: {
  place: Place
  onOpen: (place: Place) => void
  columns?: boolean
  byPeople?: boolean
}) {
  const { lang, s } = useLanguage()
  const people = formatPeople(lang, place.people)
  const level = s.levels[place.level.korean] ?? place.level.korean
  // The type rides high in its line, so a mark centred on the line looks low. It goes up to meet the word.
  const chevron = (
    <ChevronRight
      className="-mr-1 size-4 -translate-y-px text-plate-quiet transition-colors ko:-translate-y-0.5 group-hover:text-plate-foreground group-focus-visible:text-plate-foreground"
      strokeWidth={2.4}
      aria-hidden="true"
    />
  )
  return (
    <button
      type="button"
      onClick={() => onOpen(place)}
      className={`group flex min-h-[58px] w-full cursor-pointer items-center justify-between gap-3 py-[9px] text-left outline-none transition-opacity focus-visible:ring-[3px] focus-visible:ring-plate-quiet active:opacity-75 ${columns ? PLACE_COLUMNS : ''}`}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="line-clamp-2 text-base leading-[21px] font-semibold text-pretty break-keep">{place.name(lang)}</span>
        {byPeople ? (
          <span className="flex items-center gap-1.5 text-[13px] leading-[17px] text-plate-quiet">
            <span className={`size-2 shrink-0 -translate-y-px rounded-full ko:-translate-y-0.5 ${LEVEL_DOT[place.level.rank]}`} aria-hidden="true" />
            {level}
          </span>
        ) : (
          // In columns the headcount has its own, so this line stays for screen readers only.
          <span className={`text-[13px] leading-[17px] text-plate-quiet tabular-nums ${columns ? 'sm:sr-only' : ''}`}>{s.aboutPeople(people)}</span>
        )}
      </span>
      {columns && (
        <>
          <span className="max-sm:hidden" aria-hidden="true">
            {place.forecast.length > 0 && <ForecastBars place={place} />}
          </span>
          <span className="text-right text-[15px] leading-[21px] tabular-nums max-sm:hidden" aria-hidden="true">
            {people}
          </span>
        </>
      )}
      {byPeople ? (
        <span className="flex shrink-0 items-center gap-2 text-[15px] leading-[21px] font-semibold whitespace-nowrap tabular-nums">
          {/* A screen reader hears the figure as the other rows say it. */}
          <span aria-hidden="true">{people}</span>
          <span className="sr-only">{s.aboutPeople(people)}</span>
          {chevron}
        </span>
      ) : (
        <span className={`flex shrink-0 items-center gap-2 text-sm leading-[18px] font-semibold whitespace-nowrap ${columns ? 'sm:justify-self-end' : ''}`}>
          <span className={`size-2.5 -translate-y-px rounded-full ko:-translate-y-0.5 ${LEVEL_DOT[place.level.rank]}`} aria-hidden="true" />
          {level}
          {chevron}
        </span>
      )}
    </button>
  )
}
