import { Info } from 'lucide-react'
import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react'

import { PLATE_TITLE } from '@/components/headline-style'
import { LEVEL_DOT } from '@/components/level-colors'
import { LevelKey } from '@/components/level-key'
import { formatPeople, useLanguage } from '@/lib/i18n'
import type { Place } from '@shared/model/place'
import { seoulTime } from '@shared/model/seoul-time'

/** One square of the grid: a weekday, Monday first, and an hour. */
type Cell = { day: number; hour: number }

const same = (a: Cell | null, b: Cell) => a?.day === b.day && a.hour === b.hour

/**
 * One square per hour of the week. Its colour is the crowd level the city
 * usually gives that hour, the same colours as everywhere else on the site,
 * and it is brighter the busier the hour is for this place. With a file too
 * old to carry the levels, the squares are one colour and only the brightness speaks.
 *
 * The squares are small, so nothing depends on hitting one exactly: the whole
 * grid is one surface, each square's target runs edge to edge with its
 * neighbours, and the value shows on a steady line above instead of in a
 * pop-up. Point, drag a finger across, tap to hold a square, or use the arrow keys.
 * A line under the grid says it can be read.
 */
export function WeekGrid({ place }: { place: Place }) {
  const { lang, s } = useLanguage()
  const levels = place.usualLevels
  const busiest = place.busiestHour
  const now: Cell = seoulTime()
  // What the pointer or keyboard is on, and what a tap has pinned. The readout follows the first, then the second, then "now".
  const [pointed, setPointed] = useState<Cell | null>(null)
  const [held, setHeld] = useState<Cell | null>(null)
  const grid = useRef<HTMLDivElement>(null)
  const active = pointed ?? held ?? now

  const value = place.grid[active.day]?.[active.hour] ?? null
  const level = levels?.[active.day]?.[active.hour] ?? null

  // The quietest hour of this place's week is drawn faint and the busiest at full strength.
  const paint = (people: number, day: number, hour: number) => {
    const usual = levels?.[day]?.[hour]
    const share = place.weekShare(people)
    return usual
      ? `color-mix(in oklab, var(--level-${usual.rank}) ${Math.round(38 + 62 * share)}%, transparent)`
      : `color-mix(in oklab, var(--heat) ${Math.round(10 + 90 * share)}%, transparent)`
  }
  const time = `${s.daysLong[active.day]} ${s.hour(active.hour)}`

  // Which square is under a point on screen. Works for a finger dragged across, where no square gets its own events.
  const cellAt = (event: PointerEvent): Cell | null => {
    const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-day]')
    return hit && grid.current?.contains(hit) ? { day: Number(hit.dataset.day), hour: Number(hit.dataset.hour) } : null
  }

  const focus = (cell: Cell) => grid.current?.querySelector<HTMLElement>(`[data-day="${cell.day}"][data-hour="${cell.hour}"]`)?.focus()
  const onKeyDown = (event: KeyboardEvent, cell: Cell) => {
    const move: Record<string, Cell> = {
      ArrowLeft: { day: cell.day, hour: Math.max(0, cell.hour - 1) },
      ArrowRight: { day: cell.day, hour: Math.min(23, cell.hour + 1) },
      ArrowUp: { day: Math.max(0, cell.day - 1), hour: cell.hour },
      ArrowDown: { day: Math.min(6, cell.day + 1), hour: cell.hour },
      Home: { day: cell.day, hour: 0 },
      End: { day: cell.day, hour: 23 },
    }
    const next = move[event.key]
    if (!next) return
    event.preventDefault()
    focus(next)
  }

  // Every sixth hour is labelled, and so is the hour being read. A label is about three squares wide, so a regular
  // one steps aside when the hour being read is that close, and the last two hours go without (they would run off the edge).
  const labelled = (hour: number) =>
    hour === active.hour ? hour % 6 === 0 || hour < 22 : hour % 6 === 0 && Math.abs(hour - active.hour) >= 3

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className={PLATE_TITLE}>{s.weekTitle}</h3>
        {busiest && <p className="text-sm leading-[18px] text-muted-foreground">{s.weekBusiest(s.daysLong[busiest.day], s.hour(busiest.hour))}</p>}
      </div>

      {/* The readout: the hour being read, the level it usually has, and the people under it. It keeps its height, so the grid never shifts as it changes. */}
      <div className="my-3 flex min-h-[59px] items-start justify-between gap-3 border-y py-2.5" aria-hidden="true">
        <p className="flex min-w-0 flex-col gap-0.5">
          <span className="text-base leading-[21px] font-semibold">{same(active, now) ? s.weekNow(time) : time}</span>
          <span className="text-[13px] leading-[17px] text-muted-foreground tabular-nums">{value === null ? s.noReading : s.usuallyPeople(formatPeople(lang, value))}</span>
        </p>
        {level && value !== null && (
          <span className="flex shrink-0 items-center gap-2 text-sm leading-[21px] font-semibold whitespace-nowrap">
            <span className={`size-2.5 -translate-y-px rounded-full ko:-translate-y-0.5 ${LEVEL_DOT[level.rank]}`} />
            {s.usuallyLevel(s.levels[level.korean] ?? level.korean)}
          </span>
        )}
      </div>

      <div
        ref={grid}
        role="grid"
        aria-label={s.weekTitle}
        className="grid select-none"
        // A finger moving sideways reads the squares. Moving up or down still scrolls the panel.
        style={{ gridTemplateColumns: '2.25rem repeat(24, minmax(0, 1fr))', touchAction: 'pan-y' }}
        onPointerMove={(event) => {
          const cell = cellAt(event)
          if (cell && !same(pointed, cell)) setPointed(cell)
        }}
        onPointerLeave={() => setPointed(null)}
      >
        {place.grid.map((row, day) => (
          <div key={day} role="row" className="contents">
            <span
              role="rowheader"
              className={`flex items-center text-xs transition-colors ${day === active.day ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
            >
              {s.days[day]}
            </span>
            {row.map((people, hour) => {
              const cell = { day, hour }
              const label = `${s.daysLong[day]} ${s.hour(hour)}`
              const isActive = same(active, cell)
              const usual = levels?.[day]?.[hour]
              const count = people === null ? null : formatPeople(lang, people)
              return (
                <button
                  key={hour}
                  type="button"
                  role="gridcell"
                  data-day={day}
                  data-hour={hour}
                  // One stop for the Tab key. The arrow keys move within the grid.
                  tabIndex={isActive ? 0 : -1}
                  aria-label={count === null ? s.cellEmpty(label) : usual ? s.cellLevel(label, s.levels[usual.korean] ?? usual.korean, count) : s.cellPeople(label, count)}
                  aria-selected={same(held, cell)}
                  onClick={() => setHeld(same(held, cell) ? null : cell)}
                  onFocus={() => setPointed(cell)}
                  onBlur={() => setPointed(null)}
                  onKeyDown={(event) => onKeyDown(event, cell)}
                  // The button fills its whole track, so there are no dead gaps to land in. The square is drawn inside it.
                  className="group h-[34px] p-[1.5px] outline-none"
                >
                  <span
                    className={`block size-full rounded-[3px] transition-transform motion-reduce:transition-none ${people === null ? 'bg-muted' : ''} ${
                      isActive
                        ? 'scale-110 ring-2 ring-foreground'
                        : same(now, cell)
                          ? 'ring-1 ring-foreground/70'
                          : same(held, cell)
                            ? 'ring-1 ring-foreground/40'
                            : ''
                    } group-focus-visible:ring-2 group-focus-visible:ring-ring`}
                    style={
                      people === null
                        ? undefined
                        : { background: paint(people, day, hour) }
                    }
                  />
                </button>
              )
            })}
          </div>
        ))}
        <span />
        {Array.from({ length: 24 }, (_, hour) => (
          <span
            key={hour}
            aria-hidden="true"
            className={`mt-1.5 text-xs leading-[15px] whitespace-nowrap tabular-nums transition-colors ${
              hour === active.hour ? 'font-medium text-foreground' : 'text-muted-foreground'
            }`}
          >
            {labelled(hour) ? s.hour(hour) : ''}
          </span>
        ))}
      </div>
      {/* The same info mark as the hint over the train plates, so the two read as a pair. */}
      <p className="mt-2.5 flex items-center gap-[5px] text-[13px] leading-[17px] break-keep text-muted-foreground">
        <Info className="size-3.5 shrink-0 -translate-y-px" aria-hidden="true" />
        {s.weekHint}
      </p>
      {levels && <LevelKey className="mt-3 justify-between gap-x-2 text-xs leading-[15px]" />}
    </div>
  )
}
