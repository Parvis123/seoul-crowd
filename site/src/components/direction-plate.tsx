import { ArrowLeft, ArrowRight } from 'lucide-react'

import { LEVEL_DOT } from '@/components/level-colors'
import { useLanguage } from '@/lib/i18n'
import { type Outlook, bandOf } from '@/model/crowding'
import type { Station, StationDirectory } from '@/model/station'

/**
 * The trains one way from the station, as a sign plate: how full they are now,
 * when that changes, and the whole day in small. The arrow points the way the
 * trains go, at that neighbour on the name board: left for the falling stop
 * numbers, right for the rising ones.
 */
export function DirectionPlate({
  outlook,
  station,
  stations,
  slot,
  slots,
}: {
  outlook: Outlook
  station: Station
  stations: StationDirectory
  /** The half hour it is now, as an index into `slots`, or null outside service hours. */
  slot: number | null
  slots: readonly string[]
}) {
  const { lang, s } = useLanguage()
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

  return (
    <article className="flex flex-col gap-2.5 rounded-lg bg-plate px-4 pt-4 pb-3 text-plate-foreground">
      <p className="flex items-center gap-2.5">
        {!onward && <ArrowLeft className="size-[22px] shrink-0" strokeWidth={2.4} aria-hidden="true" />}
        <span
          role="img"
          aria-label={outlook.line.name(lang)}
          className="flex size-[22px] shrink-0 items-center justify-center rounded-full pt-px text-[13px] leading-none font-black"
          style={{ background: outlook.line.color, color: outlook.line.ink }}
        >
          {outlook.line.digit}
        </span>
        {/* The site writes a direction in lower case, to sit inside a sentence. On a plate it stands alone. */}
        <span className="text-[15px] leading-5 font-semibold break-keep first-letter:uppercase">{toward}</span>
        {onward && <ArrowRight className="ml-auto size-[22px] shrink-0" strokeWidth={2.4} aria-hidden="true" />}
      </p>
      {/* The dot stays level with the first line when the verdict wraps. */}
      <h2 className="mt-1 flex items-start gap-3 font-display text-4xl leading-none tracking-[-0.015em] break-keep ko:text-[38px] ko:tracking-normal">
        {outlook.band !== null && <span className={`mt-3 size-3.5 shrink-0 rounded-full ${LEVEL_DOT[outlook.band]}`} aria-hidden="true" />}
        <span>{outlook.band === null ? s.trainNone : s.verdicts[outlook.band]}</span>
      </h2>
      <p className="text-[15px] leading-5 text-plate-quiet tabular-nums">{'at' in outlook.ahead ? s.ahead[outlook.ahead.kind](outlook.ahead.at) : s.ahead[outlook.ahead.kind]}</p>

      {/* The day in half hours. Colour is how the train feels. What has passed is faded, and a yellow block on the track below marks the half hour it is now. */}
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
