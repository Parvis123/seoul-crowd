import { LEVEL_DOT } from '@/components/level-colors'
import { LineBadge } from '@/components/line-badge'
import { useLanguage } from '@/lib/i18n'
import { type Outlook, bandOf } from '@/model/crowding'
import type { Station, StationDirectory } from '@/model/station'

/** The trains one way from the station: how full they are now, when that changes, and the whole day in small. */
export function DirectionCard({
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

  return (
    <article className="rounded-xl border bg-card p-5">
      <p className="flex items-center gap-2 text-sm">
        <LineBadge line={outlook.line} />
        <span className="font-medium">{toward}</span>
      </p>
      <p className="mt-4 flex items-center gap-2.5">
        {outlook.band !== null && <span className={`size-3 rounded-full ${LEVEL_DOT[outlook.band]}`} aria-hidden="true" />}
        <span className="font-display text-3xl en:text-4xl">{outlook.band === null ? s.trainNone : s.verdicts[outlook.band]}</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">{'at' in outlook.ahead ? s.ahead[outlook.ahead.kind](outlook.ahead.at) : s.ahead[outlook.ahead.kind]}</p>

      {/* The day in half hours. Colour is how the train feels. What has passed is faded, the half hour it is now is ringed, and what is still to come stands at full strength. */}
      <div role="img" aria-label={s.trainChart(toward)} className="mt-5 flex h-16 items-end gap-px">
        {outlook.values.map((value, index) => (
          <span
            key={index}
            title={value === null ? undefined : s.trainsBar(slots[index], s.verdicts[bandOf(value)])}
            className={`flex-1 rounded-t-[2px] ${value === null ? 'bg-transparent' : LEVEL_DOT[bandOf(value)]} ${
              slot === null || index > slot ? '' : index === slot ? 'z-10 ring-2 ring-foreground' : 'opacity-30'
            }`}
            style={{ height: `${Math.max(4, ((value ?? 0) / top) * 100)}%` }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground tabular-nums" aria-hidden="true">
        <span>{slots[0]}</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>{slots[slots.length - 1]}</span>
      </div>
    </article>
  )
}
