import { ChevronRight } from 'lucide-react'

import { LEVEL_DOT } from '@/components/level-colors'
import { formatPeople, useLanguage } from '@/lib/i18n'
import type { Place } from '@shared/model/place'

/**
 * A place as a row on a sign: its name, a dot in the colour of its crowd level
 * beside how many people are there, and a chevron to say the row opens the
 * place. The level is not spelt out: in a list of the most crowded places it
 * would be the same word on every row. A screen reader still hears it. With
 * `byPeople` the row is in a list ranked by headcount, so it ends in the number
 * and the level's name sits under the place's. With `onBoard` the row is in the
 * search's list, on the board's ground and not on a dark plate.
 * The rule above a row belongs to the list it is in.
 */
export function PlaceRow({ place, onOpen, byPeople = false, onBoard = false }: { place: Place; onOpen: (place: Place) => void; byPeople?: boolean; onBoard?: boolean }) {
  const { lang, s } = useLanguage()
  const people = formatPeople(lang, place.people)
  const level = s.levels[place.level.korean] ?? place.level.korean
  const faint = onBoard ? 'text-muted-foreground' : 'text-plate-quiet'
  const lit = onBoard ? 'group-hover:text-foreground group-focus-visible:text-foreground' : 'group-hover:text-plate-foreground group-focus-visible:text-plate-foreground'
  return (
    <button
      type="button"
      onClick={() => onOpen(place)}
      // A screen reader hears every row the same way, whichever list it is in.
      aria-label={`${place.name(lang)}, ${s.aboutPeople(people)}, ${level}`}
      className={`group flex min-h-[58px] w-full cursor-pointer items-center justify-between gap-3 py-[9px] text-left outline-none transition-opacity focus-visible:ring-[3px] active:opacity-60 ${onBoard ? 'focus-visible:ring-ring' : 'focus-visible:ring-plate-quiet'}`}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="line-clamp-2 text-base leading-[21px] font-semibold text-pretty break-keep">{place.name(lang)}</span>
        <span className={`flex items-center gap-1.5 text-[13px] leading-[17px] ${faint} ${byPeople ? '' : 'tabular-nums'}`}>
          {/* The type rides high in its line, so a mark centred on the line looks low. It goes up to meet the word. */}
          <span className={`size-2 shrink-0 -translate-y-px rounded-full ko:-translate-y-0.5 ${LEVEL_DOT[place.level.rank]}`} aria-hidden="true" />
          {byPeople ? level : s.aboutPeople(people)}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2 text-[15px] leading-[21px] font-semibold whitespace-nowrap tabular-nums">
        {byPeople && people}
        <ChevronRight className={`-mr-1 size-4 -translate-y-px transition-colors ko:-translate-y-0.5 ${faint} ${lit}`} strokeWidth={2.4} aria-hidden="true" />
      </span>
    </button>
  )
}
