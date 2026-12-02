import { LEVEL_DOT } from '@/components/level-colors'
import { LevelKey } from '@/components/level-key'
import { useLanguage } from '@/lib/i18n'
import type { PlaceDirectory } from '@/model/place'

/**
 * Every place as one strip, split by the city's crowd level, most crowded
 * first. The names under it are the key to the colours; hovering a part gives its count.
 */
export function LevelStrip({ places, className = '' }: { places: PlaceDirectory; className?: string }) {
  const { s } = useLanguage()
  // Crowded first, so the part worth reading sits at the start of the line.
  const counts = places.levelCounts().reverse()
  const name = (korean: string) => s.levels[korean] ?? korean
  const label = s.levelStripLabel(counts.map(({ level, count }) => s.levelCount(count, name(level.korean))))

  return (
    <div className={className}>
      <div role="img" aria-label={label} className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
        {counts.map(
          ({ level, count }) =>
            count > 0 && (
              <span
                key={level.rank}
                className={`min-w-1.5 basis-0 transition-[flex-grow] duration-500 ${LEVEL_DOT[level.rank]}`}
                style={{ flexGrow: count }}
                title={s.levelCount(count, name(level.korean))}
              />
            ),
        )}
      </div>
      <LevelKey className="mt-2.5 justify-center gap-x-5 text-sm" />
    </div>
  )
}
