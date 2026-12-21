import { ArrowLeft, ArrowRight } from 'lucide-react'
import { type KeyboardEvent, type PointerEvent, useId, useState } from 'react'

import { LEVEL_DOT } from '@/components/level-colors'
import { LineDot } from '@/components/line-keys'
import { useLanguage } from '@/lib/i18n'
import { type Outlook, bandOf } from '@shared/model/crowding'
import type { Station, StationDirectory } from '@shared/model/station'
import { aheadLine } from '@shared/view/ahead-line'
import { readLine, slotAt } from '@shared/view/chart-read'
import { nextStop } from '@shared/view/next-stop'
import { stepSlot } from '@shared/view/step-slot'

/**
 * The trains one way from the station, as a sign plate: how full they are now,
 * when that changes, and the whole day in small. The arrow points the way the
 * trains go, at that neighbour on the name board: left for the falling stop
 * numbers, right for the rising ones. Where the site has figures for the next
 * stop that way, the plate's heading opens it; where it has none, or the line
 * ends here, the arrow is faint.
 *
 * Every plate is the same height, so nothing moves between stations: the line
 * under the verdict keeps its room even after the last train, when it is empty.
 *
 * The chart can be read. Point at it, slide a finger along it, or step through
 * it with the arrow keys, and the line under the verdict names that half hour
 * and how full its trains are. Leave it and the line says what is ahead again.
 * A finger moving up or down still scrolls the page.
 */
export function DirectionPlate({
  outlook,
  station,
  stations,
  slot,
  slots,
  opens,
  onOpen,
}: {
  outlook: Outlook
  station: Station
  stations: StationDirectory
  /** The half hour it is now, as an index into `slots`, or null outside service hours. */
  slot: number | null
  slots: readonly string[]
  /** Whether the site has train figures for a station, so that the heading can lead there. */
  opens: (station: Station) => boolean
  onOpen: (station: Station) => void
}) {
  const { lang, s } = useLanguage()
  const way = useId()
  const ends = stations.ends(outlook.line, station)
  // A branch or a fork is named by where its trains go. Otherwise the way is named by the end of the line, or on a circle by which way round.
  const toward = outlook.toward
    ? (outlook.loop ? s.routeLoop : s.routeToward)(stations.stopName(outlook.line, outlook.toward, lang))
    : ends
      ? s.routeToward(stations.stopName(outlook.line, outlook.heading === 'on' ? ends.on : ends.back, lang))
      : outlook.heading === 'on'
        ? s.routeInner
        : s.routeOuter
  const count = outlook.values.length
  // The half hour being read off the chart, kept with the station it was read at so another station starts afresh.
  const [read, setRead] = useState<{ of: string; at: number } | null>(null)
  const reading = read !== null && read.of === station.key && read.at < count ? read.at : null
  const line = reading !== null ? readLine(s, slots, outlook.values, reading) : aheadLine(s, outlook.ahead)
  const marked = reading ?? slot
  const at = (found: number | null) => setRead(found === null ? null : { of: station.key, at: found })
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const found = slotAt(event.clientX - box.left, box.width, count)
    if (found !== reading) at(found)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return at(null)
    const by = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : null
    if (by === null) return
    event.preventDefault()
    at(stepSlot(reading, slot, count, by))
  }

  const top = Math.max(1, outlook.worst)
  const onward = outlook.heading === 'on'
  const next = nextStop(outlook, station, stations, opens)
  const Arrow = onward ? ArrowRight : ArrowLeft
  const arrow = <Arrow className={`size-[22px] shrink-0 ${next ? '' : 'opacity-35'}`} strokeWidth={2.4} aria-hidden="true" />
  const heading = (
    <>
      {!onward && arrow}
      <LineDot line={outlook.line} label={outlook.line.name(lang)} />
      {/* The site writes a direction in lower case, to sit inside a sentence. On a plate it stands alone. */}
      <span id={way} className="flex-1 text-[15px] leading-5 font-semibold break-keep first-letter:uppercase">
        {toward}
      </span>
      {onward && arrow}
    </>
  )
  const row = 'flex min-h-[22px] items-center gap-2.5'

  return (
    // The plate is named by its way, so that its verdict is not heard without one.
    <article aria-labelledby={way} className="flex flex-col gap-2.5 rounded-lg bg-plate px-4 pt-4 pb-3 text-plate-foreground">
      {next ? (
        // The heading is 22px tall. The link reaches 44, up to the plate's edge and down toward the verdict, without moving anything.
        <a
          href={`${import.meta.env.BASE_URL}?station=${encodeURIComponent(next.key)}`}
          onClick={(event) => {
            event.preventDefault()
            onOpen(next)
          }}
          title={next.name(lang)}
          className={`${row} -mx-4 -mt-3.5 -mb-2 cursor-pointer rounded-lg px-4 pt-3.5 pb-2 outline-none transition-opacity hover:opacity-75 focus-visible:ring-[3px] focus-visible:ring-plate-quiet focus-visible:ring-inset active:opacity-60`}
        >
          {heading}
        </a>
      ) : (
        <p className={row}>{heading}</p>
      )}
      {/* The dot stays level with the first line when the verdict wraps. */}
      <h2 className="mt-1 flex items-start gap-3 font-display text-[30px] leading-none tracking-[-0.015em] break-keep ko:text-[34px] ko:tracking-normal">
        {outlook.band !== null && <span className={`mt-2 size-3.5 shrink-0 rounded-full ko:mt-2.5 ${LEVEL_DOT[outlook.band]}`} aria-hidden="true" />}
        <span>{outlook.band === null ? s.trainNone : s.verdicts[outlook.band]}</span>
      </h2>
      {/* The line keeps its room when it has nothing to say, so the chart never moves. */}
      <p className={`min-h-5 text-[15px] leading-5 tabular-nums ${reading !== null ? 'text-plate-foreground' : 'text-plate-quiet'}`}>{line}</p>

      {/* The day in half hours. Colour is how the train feels. What has passed is faded, and a white block on the track below marks the half hour it is now, or the one being read. */}
      <div className="mt-1.5 flex flex-col">
        <div
          role="slider"
          tabIndex={0}
          aria-label={s.trainChart(toward)}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, count - 1)}
          aria-valuenow={marked ?? 0}
          aria-valuetext={marked !== null && marked < count ? readLine(s, slots, outlook.values, marked) : undefined}
          onKeyDown={onKeyDown}
          onBlur={() => at(null)}
          onPointerDown={point}
          onPointerMove={point}
          onPointerLeave={() => at(null)}
          onPointerCancel={() => at(null)}
          // A finger lifted lets go. A mouse keeps reading until it leaves.
          onPointerUp={(event) => event.pointerType !== 'mouse' && at(null)}
          // A finger moving sideways reads the bars. Moving up or down still scrolls the page.
          style={{ touchAction: 'pan-y' }}
          className="flex h-24 cursor-crosshair items-end gap-0.5 rounded-t-sm outline-none select-none focus-visible:ring-[3px] focus-visible:ring-plate-quiet"
        >
          {outlook.values.map((value, index) => (
            <span
              key={index}
              className={`flex-1 rounded-t-[2px] ${value === null ? 'bg-transparent' : LEVEL_DOT[bandOf(value)]} ${(reading !== null ? index !== reading : slot !== null && index < slot) ? 'opacity-[0.32]' : ''}`}
              style={{ height: `${Math.max(4, ((value ?? 0) / top) * 100)}%` }}
            />
          ))}
        </div>
        <div className="relative h-[5px] bg-plate-rule" aria-hidden="true">
          {marked !== null && <span className="absolute top-0 h-[5px] w-3 bg-now" style={{ left: `calc(${((marked + 0.5) / slots.length) * 100}% - 6px)` }} />}
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-plate-tick tabular-nums" aria-hidden="true">
          <span>{slots[0]}</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>{slots[slots.length - 1]}</span>
        </div>
      </div>
    </article>
  )
}
