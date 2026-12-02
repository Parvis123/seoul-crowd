import { LEVEL_DOT } from '@/components/level-colors'
import { useLanguage } from '@/lib/i18n'
import { CrowdLevel } from '@/model/place'

/** The key to the four crowd-level colours: a dot and the level's name for each, most crowded first. */
export function LevelKey({ className = '' }: { className?: string }) {
  const { s } = useLanguage()
  return (
    <ul aria-hidden="true" className={`flex flex-wrap gap-y-1 text-muted-foreground ${className}`}>
      {[...CrowdLevel.all].reverse().map((level) => (
        <li key={level.rank} className="flex items-center gap-1.5">
          <span className={`size-2 rounded-full ${LEVEL_DOT[level.rank]}`} />
          {s.levels[level.korean] ?? level.korean}
        </li>
      ))}
    </ul>
  )
}
