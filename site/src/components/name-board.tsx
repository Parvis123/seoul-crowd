import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { useLanguage } from '@/lib/i18n'
import type { Heading } from '@shared/model/crowding'
import type { Line } from '@shared/model/line'
import type { Station, StationDirectory } from '@shared/model/station'

const NEIGHBOUR = 'flex flex-col justify-center text-[13px] leading-[17px] font-semibold break-keep text-muted-foreground'
const CHEVRON = 'size-4 shrink-0'
const LINK = 'cursor-pointer rounded-sm outline-none hover:text-foreground focus-visible:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring'

/**
 * A neighbouring stop, on the side it lies: left for `back`, right for `on`.
 * With a station to open it is a link to that station, and a chevron says so.
 * Without one it is only a name, set in from the edge by the chevron's width,
 * so that it lines up with the rows that have one.
 */
function Stop({
  name,
  side,
  note,
  to,
  onOpen,
  className = '',
}: {
  name: string
  side: Heading
  /** Where a branch leads, under its first stop. */
  note?: string
  to: Station | null
  onOpen: (station: Station) => void
  className?: string
}) {
  const look = `${NEIGHBOUR} ${side === 'on' ? 'text-right' : ''} ${className}`
  const body = (
    <>
      <span className={`flex items-center gap-0.5 ${side === 'on' ? 'justify-end' : ''}`}>
        {side === 'back' && (to ? <ChevronLeft className={CHEVRON} strokeWidth={2.4} aria-hidden="true" /> : <span className={CHEVRON} />)}
        <span>{name}</span>
        {side === 'on' && (to ? <ChevronRight className={CHEVRON} strokeWidth={2.4} aria-hidden="true" /> : <span className={CHEVRON} />)}
      </span>
      {note && <span className={`text-xs leading-4 font-normal ${side === 'back' ? 'pl-[18px]' : 'pr-[18px]'}`}>{note}</span>}
    </>
  )
  if (!to) return <span className={look}>{body}</span>
  return (
    <a
      href={`${import.meta.env.BASE_URL}?station=${encodeURIComponent(to.key)}`}
      onClick={(event) => {
        event.preventDefault()
        onOpen(to)
      }}
      className={`${look} ${LINK}`}
    >
      {body}
    </a>
  )
}

/**
 * The station's name board, after the one on its platform: a band in the
 * colours of its lines, the name in both languages, and for each line the stop
 * before, the stop number in a ring, and the stop after. Left is the way of
 * the falling stop numbers and right of the rising ones, which is where each
 * direction plate's arrow points. Where a branch sets out, or a fork's other
 * arm, its first stop is listed too. A stop the site has figures for opens
 * that station. The way to any other station is the board's foot, the search,
 * as on the Seoul board. With `joined`, a sign hangs straight under the board,
 * so its foot is square and has no edge of its own.
 */
export function NameBoard({
  station,
  stations,
  lines,
  branches,
  opens,
  onOpen,
  foot,
  joined = false,
}: {
  station: Station
  stations: StationDirectory
  /** The lines the board shows, in the order of their plates. */
  lines: readonly Line[]
  /** The ways out that are not one of a line's two main ones: a branch that starts here, or a fork's other arm. */
  branches: readonly { line: Line; heading: Heading; toward: string }[]
  /** Whether the site has train figures for a station, so that its stop can lead there. */
  opens: (station: Station) => boolean
  onOpen: (station: Station) => void
  /** The board's last row: the search for another station. */
  foot?: ReactNode
  joined?: boolean
}) {
  const { lang, s } = useLanguage()
  const other = lang === 'en' ? 'ko' : 'en'
  const rows = lines.flatMap((line) => {
    const place = stations.neighbours(line, station)
    if (!place) return []
    // A branch is shown by its first stop, on the side its plate's arrow points.
    const spurs = branches.flatMap((each) => {
      const next = each.line === line ? stations.stopToward(line, station, each.toward) : null
      return next ? [{ ...each, next }] : []
    })
    return [{ line, ...place, spurs }]
  })
  const stop = (line: Line, named: string) => {
    const there = stations.stationAt(line, named)
    return { name: stations.stopName(line, named, lang), to: there && opens(there) ? there : null, onOpen }
  }

  return (
    <section aria-label={s.boardLabel} className={`flex flex-col overflow-hidden rounded-lg border bg-card ${joined ? 'rounded-b-none border-b-0' : ''}`}>
      <div className="flex h-3" aria-hidden="true">
        {lines.map((line) => (
          <span key={line.id} className="flex-1" style={{ background: line.color }} />
        ))}
      </div>
      <p className="flex flex-col items-center gap-1 px-3 pt-[18px] text-center">
        <span className="text-[30px] leading-none font-black tracking-[-0.015em] text-balance en:font-bold ko:tracking-normal">{station.name(lang)}</span>
        <span lang={other} className="text-[13px] leading-none font-medium text-muted-foreground">
          {station.name(other)}
        </span>
      </p>
      {rows.length > 0 && (
        <div className="flex flex-col gap-2 px-2.5 pt-3.5">
          {rows.map(({ line, code, back, on, spurs }) => {
            // A link reaches 44px for a finger to find, past the row's own 38, without moving anything.
            // Where a branch's stop sits right under it, it reaches up instead, as far as the name leaves room.
            const reach = spurs.length ? '-mt-2.5 pt-[15px] pb-[5px]' : '-my-[3px] min-h-11'
            return (
              <div key={line.id} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2">
                <span>{back && <Stop {...stop(line, back)} side="back" className={reach} />}</span>
                <span
                  role="img"
                  aria-label={s.stopLabel(line.name(lang), code)}
                  className="flex size-[38px] items-center justify-center rounded-full border-4 pt-px text-xs leading-none font-extrabold"
                  style={{ borderColor: line.color }}
                >
                  {code}
                </span>
                <span>{on && <Stop {...stop(line, on)} side="on" className={reach} />}</span>
                {/* A branch's first stop is listed under the main one on its side, with where it leads. */}
                {spurs.map((spur) => (
                  <Stop
                    key={spur.toward}
                    {...stop(line, spur.next)}
                    side={spur.heading}
                    note={s.routeToward(stations.stopName(line, spur.toward, lang))}
                    className={`-mt-1.5 -mb-[3px] pb-[3px] ${spur.heading === 'back' ? 'col-start-1' : 'col-start-3'}`}
                  />
                ))}
              </div>
            )
          })}
        </div>
      )}
      {foot}
    </section>
  )
}
