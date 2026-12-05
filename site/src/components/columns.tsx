import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export type Column = {
  id: string
  value: number
  axis: string // the label under the column, or '' for none
  text: string // what the column says on hover, on focus and to a screen reader
  /** A background class for this column. Left out, the tallest column is picked out and the rest are grey. */
  tone?: string
}

/**
 * A small column chart with the tallest column picked out, for "when is it busiest".
 * Pass `peakValue` to print the tallest column's figure above it.
 */
export function Columns({
  items,
  label,
  peakValue,
  scaleTo,
}: {
  items: Column[]
  label: string
  peakValue?: string
  /** The value a full-height column stands for. Give the same one to several charts so their heights can be compared. */
  scaleTo?: number
}) {
  const max = Math.max(1, scaleTo ?? 0, ...items.map((item) => item.value))
  const peak = items.reduce((best, item) => (item.value > best.value ? item : best), items[0])
  return (
    <TooltipProvider delayDuration={80}>
      <div role="group" aria-label={label}>
        <div className={`flex items-end gap-1 border-b border-border ${peakValue ? 'h-28 pt-5' : 'h-[88px]'}`}>
          {items.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={item.text}
                  className="group relative flex h-full min-w-0 flex-1 items-end justify-center focus-visible:outline-none"
                >
                  <span
                    className={`relative w-full rounded-t-[2px] transition-opacity group-hover:opacity-80 group-focus-visible:ring-2 group-focus-visible:ring-ring ${
                      item.tone ?? (item === peak ? 'bg-heat' : 'bg-muted-foreground/30')
                    }`}
                    style={{ height: `${Math.max(1.5, (item.value / max) * 100)}%` }}
                  >
                    {item === peak && peakValue && (
                      <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-xs font-medium whitespace-nowrap text-foreground">
                        {peakValue}
                      </span>
                    )}
                  </span>
                </button>
              </TooltipTrigger>
              <TooltipContent>{item.text}</TooltipContent>
            </Tooltip>
          ))}
        </div>
        <div className="mt-1.5 flex gap-1 text-xs leading-[15px] text-muted-foreground tabular-nums" aria-hidden="true">
          {items.map((item) => (
            <span key={item.id} className="flex min-w-0 flex-1">
              <span className="shrink-0 whitespace-nowrap">{item.axis}</span>
            </span>
          ))}
        </div>
      </div>
    </TooltipProvider>
  )
}
