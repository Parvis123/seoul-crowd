import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useId } from 'react'

import { LEVEL_DOT } from '@/components/level-colors'
import { useLanguage } from '@/lib/i18n'
import { type Outlook, bandOf } from '@shared/model/crowding'
import type { Station, StationDirectory } from '@shared/model/station'

/**
 * The trains one way from the station, as a sign plate: how full they are now,
 * when that changes, and the whole day in small. The arrow points the way the
 * trains go, at that neighbour on the name board: left for the falling stop
 * numbers, right for the rising ones. Where the site has figures for that
 * next stop, the arrow opens it.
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
  /** Whether the site has train figures for a station, so that the arrow can lead there. */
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
  const top = Math.max(1, outlook.worst)
  const onward = outlook.heading === 'on'
  // The next stop this way: the first of a branch or a loop, otherwise the neighbour on the main run.
  const nextStop = outlook.toward ? stations.stopToward(outlook.line, station, outlook.toward) : (stations.neighbours(outlook.line, station)?.[outlook.heading] ?? null)
  const there = nextStop ? stations.stationAt(outlook.line, nextStop) : null
  const next = there && opens(there) ? there : null
  const Arrow = onward ? ArrowRight : ArrowLeft
  const arrow = <Arrow className="size-[22px] shrink-0" strokeWidth={2.4} aria-hidden="true" />
  // The link is 44px across for a finger, reaching into the plate's own padding so that nothing moves.
  const point = next ? (
    <a
      href={`${import.meta.env.BASE_URL}?station=${encodeURIComponent(next.key)}`}
      onClick={(event) => {
        event.preventDefault()
        onOpen(next)
      }}
      aria-label={next.name(lang)}
      className={`-my-[11px] cursor-pointer rounded-lg p-[11px] outline-none transition-opacity hover:opacity-75 focus-visible:ring-[3px] focus-visible:ring-plate-quiet ${onward ? '-mr-[11px] ml-auto' : '-ml-[11px] -mr-[11px]'}`}
    >
      {arrow}
    </a>
  ) : (
    <span className={onward ? 'ml-auto' : ''}>{arrow}</span>
  )

  return (
    // The plate is named by its way, so that its verdict is not heard without one.
    <article aria-labelledby={way} className="flex flex-col gap-2.5 rounded-lg bg-plate px-4 pt-4 pb-3 text-plate-foreground">
      <p className="flex items-center gap-2.5">
        {!onward && point}
        <span
          role="img"
          aria-label={outlook.line.name(lang)}
          className="flex size-[22px] shrink-0 items-center justify-center rounded-full pt-px text-[13px] leading-none font-black"
          style={{ background: outlook.line.dot, color: outlook.line.ink }}
        >
          {outlook.line.digit}
        </span>
        {/* The site writes a direction in lower case, to sit inside a sentence. On a plate it stands alone. */}
        <span id={way} className="text-[15px] leading-5 font-semibold break-keep first-letter:uppercase">{toward}</span>
        {onward && point}
      </p>
      {/* The dot stays level with the first line when the verdict wraps. */}
      <h2 className="mt-1 flex items-start gap-3 font-display text-[30px] leading-none tracking-[-0.015em] break-keep ko:text-[34px] ko:tracking-normal">
        {outlook.band !== null && <span className={`mt-2 size-3.5 shrink-0 rounded-full ko:mt-2.5 ${LEVEL_DOT[outlook.band]}`} aria-hidden="true" />}
        <span>{outlook.band === null ? s.trainNone : s.verdicts[outlook.band]}</span>
      </h2>
      {/* After the last train there is nothing ahead to say. The line keeps its height, so the plate does not change size. */}
      <p className="min-h-5 text-[15px] leading-5 text-plate-quiet tabular-nums">{outlook.ahead && ('at' in outlook.ahead ? s.ahead[outlook.ahead.kind](outlook.ahead.at) : s.ahead[outlook.ahead.kind])}</p>

      {/* The day in half hours. Colour is how the train feels. What has passed is faded, and a white block on the track below marks the half hour it is now. */}
      <div className="mt-1.5 flex flex-col">
        <div role="img" aria-label={s.trainChart(toward)} className="flex h-[60px] items-end gap-0.5">
          {outlook.values.map((value, index) => (
            <span
              key={index}
              title={value === null ? undefined : s.trainsBar(slots[index], s.verdicts[bandOf(value)])}
              className={`flex-1 rounded-t-[1px] ${value === null ? 'bg-transparent' : LEVEL_DOT[bandOf(value)]} ${slot !== null && index < slot ? 'opacity-[0.32]' : ''}`}
              style={{ height: `${Math.max(4, ((value ?? 0) / top) * 100)}%` }}
            />
          ))}
        </div>
        <div className="relative h-[5px] bg-plate-rule" aria-hidden="true">
          {slot !== null && <span className="absolute top-0 h-[5px] w-3 bg-now" style={{ left: `calc(${((slot + 0.5) / slots.length) * 100}% - 6px)` }} />}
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
