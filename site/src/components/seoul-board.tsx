import { type ReactNode, useId } from 'react'

import { LEVEL_DOT } from '@/components/level-colors'
import { useLanguage } from '@/lib/i18n'
import type { PlaceDirectory } from '@/model/place'

/**
 * The Places screen's name board. Where a station's board has a band in its
 * lines' colours, this one has every place by crowd level, crowded first, each
 * part as wide as its count. Under the name are the four counts, which are the
 * key to the band's colours. At its foot is the way to any other place, where
 * a station's board has "Change station". With `joined`, a sign hangs straight
 * under the board, so its foot is square and has no edge of its own.
 */
export function SeoulBoard({ places, joined = false, children }: { places: PlaceDirectory; joined?: boolean; children?: ReactNode }) {
  const { lang, s } = useLanguage()
  const name = useId()
  const other = lang === 'en' ? 'ko' : 'en'
  // Crowded first, so the part worth reading sits at the start of the line.
  const counts = places.levelCounts().reverse()

  return (
    <section aria-labelledby={name} className={`flex flex-col overflow-hidden rounded-lg border bg-card ${joined ? 'rounded-b-none border-b-0' : ''}`}>
      <div className="flex h-3 gap-0.5" aria-hidden="true">
        {counts.map(
          ({ level, count }) =>
            count > 0 && (
              <span
                key={level.rank}
                className={`min-w-1.5 basis-0 transition-[flex-grow] duration-500 motion-reduce:transition-none ${LEVEL_DOT[level.rank]}`}
                style={{ flexGrow: count }}
              />
            ),
        )}
      </div>
      <p id={name} className="flex flex-col items-center gap-1 px-3 pt-[18px] text-center">
        <span className="text-[30px] leading-none font-black tracking-[-0.015em] en:font-bold ko:tracking-normal">{s.city}</span>
        <span lang={other} className="text-[13px] leading-none font-medium text-muted-foreground">
          {s.cityOther}
        </span>
      </p>
      {/* Four across a phone. With more room they gather under the name, not a quarter of the board each. */}
      <ul className="grid grid-cols-4 gap-2.5 px-4 pt-[18px] pb-4 sm:flex sm:justify-center sm:gap-x-12">
        {counts.map(({ level, count }) => (
          <li key={level.rank} className="flex flex-col gap-1">
            <span className="flex items-center gap-1.5 text-2xl leading-none font-bold tabular-nums">
              <span className={`size-2.5 shrink-0 -translate-y-0.5 rounded-full ${LEVEL_DOT[level.rank]}`} aria-hidden="true" />
              {count}
            </span>
            <span className="text-xs leading-[15px] break-keep text-muted-foreground">{s.levels[level.korean] ?? level.korean}</span>
          </li>
        ))}
      </ul>
      {children}
    </section>
  )
}
