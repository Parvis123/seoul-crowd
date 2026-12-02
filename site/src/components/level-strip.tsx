import { useState } from 'react'

import { LEVEL_DOT } from '@/components/level-colors'
import { LevelKey } from '@/components/level-key'
import { useLanguage } from '@/lib/i18n'
import type { PlaceDirectory } from '@/model/place'

/**
 * Every place as one strip, split by the city's crowd level, most crowded
 * first. The names under it are the key to the colours, with the number of
 * crowded places beside "Crowded". Pointing at a part of the strip, or at its
 * name, lights that part up and shows its number; on a touch screen a tap does the same.
 */
export function LevelStrip({ places, className = '' }: { places: PlaceDirectory; className?: string }) {
  const { s } = useLanguage()
  const [lit, setLit] = useState<number | null>(null)
  // Crowded first, so the part worth reading sits at the start of the line.
  const counts = places.levelCounts().reverse()
  const name = (korean: string) => s.levels[korean] ?? korean
  const label = s.levelStripLabel(counts.map(({ level, count }) => s.levelCount(count, name(level.korean))))

  return (
    <div className={className}>
      <div role="img" aria-label={label} className="flex gap-0.5">
        {counts.map(
          ({ level, count }) =>
            count > 0 && (
              // The part is taller than the bar drawn in it, so it is easy to point at.
              <span
                key={level.rank}
                className="group -my-2 min-w-1.5 basis-0 py-2 transition-[flex-grow] duration-500"
                style={{ flexGrow: count }}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setLit(level.rank)}
                onPointerLeave={(event) => event.pointerType === 'mouse' && setLit(null)}
                onPointerDown={(event) => event.pointerType !== 'mouse' && setLit(lit === level.rank ? null : level.rank)}
              >
                <span
                  className={`block h-2.5 transition-shadow duration-300 group-first:rounded-l-full group-last:rounded-r-full ${LEVEL_DOT[level.rank]}`}
                  style={lit === level.rank ? { boxShadow: `0 0 14px 2px color-mix(in oklab, var(--level-${level.rank}) 75%, transparent)` } : undefined}
                />
              </span>
            ),
        )}
      </div>
      <LevelKey
        className="mt-2.5 justify-center gap-x-5 text-sm"
        counts={new Map(counts.map(({ level, count }) => [level.rank, count]))}
        lit={lit}
        onLit={setLit}
      />
    </div>
  )
}
