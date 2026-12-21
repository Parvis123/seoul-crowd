import { useLanguage } from '@/lib/i18n'
import type { Line } from '@shared/model/line'
import type { BoardKey } from '@shared/view/board-keys'

/** A key as the board draws it: its line, and for a branch what a screen reader calls it. */
export type LineKey = BoardKey<Line> & { spoken: string }

/** A line's mark on a plate or a key: its number on its own colour. */
export function LineDot({ line, label }: { line: Line; label?: string }) {
  return (
    <span
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      className="flex size-[22px] shrink-0 items-center justify-center rounded-full pt-px text-[13px] leading-none font-black"
      style={{ background: line.dot, color: line.ink }}
    >
      {line.digit}
    </span>
  )
}

/**
 * A key for each of a station's lines, on its board, and for a branch that leaves it. The station shows
 * one at a time: the chosen key is in the plates' ground, and the stops on the board and the plates under
 * it are that key's. A branch's key has its line's dot and the word for a branch: where it leads is on its
 * plate. A station on one line has one key, so every board is laid out alike and nothing moves between stations.
 */
export function LineKeys({ keys, chosen, onKey }: { keys: readonly LineKey[]; chosen: LineKey; onKey: (key: LineKey) => void }) {
  const { lang, s } = useLanguage()
  return (
    <div role="tablist" className="flex justify-center gap-2">
      {keys.map((key) => {
        const on = key.id === chosen.id
        return (
          <button
            key={key.id}
            type="button"
            role="tab"
            aria-selected={on}
            aria-label={key.spoken}
            onClick={() => onKey(key)}
            // The edge is in the line's own colour, like the ring round its stop number. On a dark board the
            // plates' ground is close to the board's, so the keys not chosen have a fainter edge.
            style={{ '--line': key.line.color } as React.CSSProperties}
            // A lone key is the width of one of three, so it reads as the line's name, not as a bar to press.
            className={`flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-(--line) text-[15px] leading-5 font-semibold outline-none transition-opacity focus-visible:ring-[3px] focus-visible:ring-ring sm:max-w-44 ${keys.length === 1 ? 'max-w-[31.5%]' : ''} ${on ? 'bg-plate text-plate-foreground' : 'text-muted-foreground hover:text-foreground active:opacity-60 dark:border-(--line)/35'}`}
          >
            <LineDot line={key.line} />
            <span className="truncate">{key.toward === null ? key.line.name(lang) : s.branchKey}</span>
          </button>
        )
      })}
    </div>
  )
}
