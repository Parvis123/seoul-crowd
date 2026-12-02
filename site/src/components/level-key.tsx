import { LEVEL_DOT } from '@/components/level-colors'
import { useLanguage } from '@/lib/i18n'
import { CrowdLevel } from '@/model/place'

/**
 * The key to the four crowd-level colours: a dot and the level's name for each,
 * most crowded first. Give it `counts` to put a number beside a name: Crowded
 * always shows its own, since that is the one worth knowing, and the others
 * show theirs while that level is `lit`. Every number keeps its room when
 * hidden, so the key does not shift as they come and go.
 */
export function LevelKey({
  className = '',
  counts,
  lit = null,
  onLit,
}: {
  className?: string
  /** How many places are at each level, by the level's rank. */
  counts?: ReadonlyMap<number, number>
  /** The rank of the level being pointed at, if any. */
  lit?: number | null
  onLit?: (rank: number | null) => void
}) {
  const { s } = useLanguage()
  return (
    <ul aria-hidden="true" className={`flex flex-wrap gap-y-1 text-muted-foreground ${className}`}>
      {[...CrowdLevel.all].reverse().map((level) => (
        <li
          key={level.rank}
          className={`flex items-center gap-1.5 transition-colors ${lit === level.rank ? 'text-foreground' : ''}`}
          onPointerEnter={onLit && ((event) => event.pointerType === 'mouse' && onLit(level.rank))}
          onPointerLeave={onLit && ((event) => event.pointerType === 'mouse' && onLit(null))}
        >
          <span className={`size-2 rounded-full ${LEVEL_DOT[level.rank]}`} />
          {s.levels[level.korean] ?? level.korean}
          {counts && (
            <span
              className={`font-medium text-foreground tabular-nums transition-opacity ${level === CrowdLevel.crowded || lit === level.rank ? '' : 'opacity-0'}`}
            >
              {counts.get(level.rank) ?? 0}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
