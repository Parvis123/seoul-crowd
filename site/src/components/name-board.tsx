import { ChevronLeft, ChevronRight, Search } from 'lucide-react'

import { useLanguage } from '@/lib/i18n'
import type { Line } from '@/model/line'
import type { Station, StationDirectory } from '@/model/station'

const NEIGHBOUR = 'flex items-center gap-0.5 text-[13px] leading-[17px] font-semibold break-keep text-muted-foreground'

/**
 * The station's name board, after the one on its platform: a band in the
 * colours of its lines, the name in both languages, and for each line the stop
 * before, the stop number in a ring, and the stop after. Left is the way of
 * the falling stop numbers and right of the rising ones, which is where each
 * direction plate's arrow points. The way to another station is at the foot.
 */
export function NameBoard({
  station,
  stations,
  lines,
  onChange,
}: {
  station: Station
  stations: StationDirectory
  /** The lines the board shows, in the order of their plates. */
  lines: readonly Line[]
  onChange: () => void
}) {
  const { lang, s } = useLanguage()
  const other = lang === 'en' ? 'ko' : 'en'
  const rows = lines.flatMap((line) => {
    const place = stations.neighbours(line, station)
    return place ? [{ line, ...place }] : []
  })

  return (
    <section aria-label={s.boardLabel} className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <div className="flex h-3" aria-hidden="true">
        {lines.map((line) => (
          <span key={line.id} className="flex-1" style={{ background: line.color }} />
        ))}
      </div>
      <p className="flex flex-col items-center gap-1 px-3 pt-[18px] text-center">
        <span className="text-[30px] leading-none font-black tracking-[-0.015em] text-balance ko:tracking-normal">{station.name(lang)}</span>
        <span lang={other} className="text-[13px] leading-none font-medium text-muted-foreground">
          {station.name(other)}
        </span>
      </p>
      {rows.length > 0 && (
        <div className="flex flex-col gap-2 px-2.5 pt-3.5">
          {rows.map(({ line, code, back, on }) => (
            <div key={line.id} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
              <span className={NEIGHBOUR}>
                {back && (
                  <>
                    <ChevronLeft className="size-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                    <span>{stations.stopName(line, back, lang)}</span>
                  </>
                )}
              </span>
              <span
                role="img"
                aria-label={s.stopLabel(line.name(lang), code)}
                className="flex size-[38px] items-center justify-center rounded-full border-4 pt-px text-xs leading-none font-extrabold"
                style={{ borderColor: line.color }}
              >
                {code}
              </span>
              <span className={`${NEIGHBOUR} justify-end text-right`}>
                {on && (
                  <>
                    <span>{stations.stopName(line, on, lang)}</span>
                    <ChevronRight className="size-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="flex justify-center px-2.5 pt-1 pb-2">
        <button
          type="button"
          onClick={onChange}
          className="flex h-11 cursor-pointer items-center gap-2 rounded-lg px-3.5 text-sm font-semibold underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Search className="size-[18px] shrink-0" aria-hidden="true" />
          {s.changeStation}
        </button>
      </div>
    </section>
  )
}
