import { type ReactNode, useId } from 'react'

import { LEVEL_DOT } from '@/components/level-colors'
import { useLanguage } from '@/lib/i18n'
import type { CrowdLevel, PlaceDirectory } from '@shared/model/place'

/**
 * The Places screen's name board. Where a station's board has a band in its
 * lines' colours, this one has every place by crowd level, crowded first, each
 * part as wide as its count. Under the name are the four counts, which are the
 * key to the band's colours. Each count is also a key: pressing it asks for the
 * places at that level, and the one pressed is underlined while the band keeps
 * only its colour. At its foot is the way to any other place, where a station's
 * board has "Change station". With `joined`, a sign hangs straight under the
 * board, so its foot is square and has no edge of its own.
 */
export function SeoulBoard({
  places,
  picked = null,
  onPick,
  controls,
  joined = false,
  children,
}: {
  places: PlaceDirectory
  /** The level whose count is pressed. */
  picked?: CrowdLevel | null
  onPick: (level: CrowdLevel) => void
  /** The sign the counts fill, while it shows. */
  controls?: string
  joined?: boolean
  children?: ReactNode
}) {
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
                className={`min-w-1.5 basis-0 transition-[flex-grow,opacity] duration-500 motion-reduce:transition-none ${LEVEL_DOT[level.rank]} ${picked && picked !== level ? 'opacity-[0.28]' : ''}`}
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
      <ul className="grid grid-cols-4 px-1.5 pt-2.5 pb-2 sm:flex sm:justify-center sm:gap-x-7">
        {counts.map(({ level, count }) => (
          <li key={level.rank} className="flex">
            {/* A level nowhere is at has nothing to list, so its count is not a key. */}
            <button
              type="button"
              disabled={count === 0}
              aria-pressed={picked === level}
              aria-controls={controls}
              onClick={() => onPick(level)}
              className="flex grow cursor-pointer flex-col gap-1 border-b-[3px] border-transparent px-2.5 pt-2 pb-[5px] text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset active:opacity-75 disabled:cursor-default aria-pressed:border-foreground aria-[pressed=false]:enabled:hover:border-border"
            >
              <span className="flex items-center gap-1.5 text-2xl leading-none font-bold tabular-nums">
                <span className={`size-2.5 shrink-0 -translate-y-0.5 rounded-full ${LEVEL_DOT[level.rank]}`} aria-hidden="true" />
                {count}
              </span>
              <span className="text-xs leading-[15px] break-keep text-muted-foreground">{s.levels[level.korean] ?? level.korean}</span>
            </button>
          </li>
        ))}
      </ul>
      {children}
    </section>
  )
}
