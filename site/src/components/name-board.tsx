import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type ReactNode, type Ref } from 'react'

import { type LineKey, LineKeys } from '@/components/line-keys'
import { useLanguage } from '@/lib/i18n'
import type { Heading } from '@shared/model/crowding'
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
  to,
  onOpen,
  className = '',
}: {
  name: string
  side: Heading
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
 * colours of its lines, the name in both languages, and for one line the stop
 * before, the stop number in a ring, and the stop after. Under the name is a
 * key for each of the station's lines, and the stops are those of the key
 * chosen. A station on one line has its one key all the same, so the board is
 * the same height at every station and its stops never move. Left is the way of
 * the falling stop numbers and right of the rising ones, which is where each
 * direction plate's arrow points. A branch that sets out here, or a fork's
 * other arm, has a key of its own, and under it the board lists the branch's
 * first stop alone, on the side it leaves by. A stop the site has figures for
 * opens that station. The way to any other station is the board's foot, the
 * search. With `joined`, a sign hangs straight under the board, so its foot is
 * square and has no edge of its own. The station's name is the page's heading.
 */
export function NameBoard({
  station,
  stations,
  keys,
  chosen,
  onKey,
  opens,
  onOpen,
  foot,
  joined = false,
  heading,
}: {
  station: Station
  stations: StationDirectory
  /** A key for each line that has plates, and for each branch, in the plates' order. The band is in the lines' colours. */
  keys: readonly LineKey[]
  /** The key whose stops the board lists. */
  chosen: LineKey
  onKey: (key: LineKey) => void
  /** Whether the site has train figures for a station, so that its stop can lead there. */
  opens: (station: Station) => boolean
  onOpen: (station: Station) => void
  /** The board's last row: the search for another station. */
  foot?: ReactNode
  joined?: boolean
  /** The station's name, which takes the focus when a station is chosen. */
  heading?: Ref<HTMLHeadingElement>
}) {
  const { lang, s } = useLanguage()
  const other = lang === 'en' ? 'ko' : 'en'
  const lines = [...new Set(keys.map((key) => key.line))]
  const { line } = chosen
  const place = stations.neighbours(line, station)
  // A branch's key lists the branch's first stop alone, on the side its plate's arrow points.
  const first = chosen.toward === null ? null : stations.stopToward(line, station, chosen.toward)
  const back = chosen.toward === null ? place?.back : chosen.heading === 'back' ? first : null
  const on = chosen.toward === null ? place?.on : chosen.heading === 'on' ? first : null
  const stop = (named: string) => {
    const there = stations.stationAt(line, named)
    return { name: stations.stopName(line, named, lang), to: there && opens(there) ? there : null, onOpen }
  }

  return (
    <section aria-label={s.boardLabel} className={`flex flex-col overflow-hidden rounded-lg border bg-card ${joined ? 'rounded-b-none border-b-0' : ''}`}>
      <div className="flex h-3" aria-hidden="true">
        {lines.map((each) => (
          <span key={each.id} className="flex-1" style={{ background: each.color }} />
        ))}
      </div>
      <div className="flex flex-col items-center gap-1 px-3 pt-[18px] text-center">
        <h1 ref={heading} tabIndex={-1} className="text-[30px] leading-none font-black tracking-[-0.015em] text-balance outline-none en:font-bold ko:tracking-normal">
          {station.name(lang)}
        </h1>
        <p lang={other} className="text-[13px] leading-none font-medium text-muted-foreground">
          {station.name(other)}
        </p>
      </div>
      {/* Every station has the keys, one for each line, so the stops under them are in the same place at every station. */}
      <div className="px-3 pt-4">
        <LineKeys keys={keys} chosen={chosen} onKey={onKey} />
      </div>
      {place && (
        // A link reaches 44px for a finger to find, past the row's own 38, without moving anything.
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2 px-2.5 pt-3.5">
          <span>{back && <Stop {...stop(back)} side="back" className="-my-[3px] min-h-11" />}</span>
          <span
            role="img"
            aria-label={s.stopLabel(line.name(lang), place.code)}
            // A number with a letter before it, like P549, is four figures wide. It is set smaller so it stays inside the ring.
            className={`flex size-[38px] items-center justify-center rounded-full border-4 pt-px leading-none font-extrabold ${place.code.length > 3 ? 'text-[10px]' : 'text-xs'}`}
            style={{ borderColor: line.color }}
          >
            {place.code}
          </span>
          <span>{on && <Stop {...stop(on)} side="on" className="-my-[3px] min-h-11" />}</span>
        </div>
      )}
      {foot}
    </section>
  )
}
