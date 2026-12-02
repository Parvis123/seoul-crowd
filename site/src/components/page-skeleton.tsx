import { HEADLINE } from '@/components/headline-style'
import { Skeleton } from '@/components/ui/skeleton'
import { useLanguage } from '@/lib/i18n'

// Each screen in outline while its figures load. The outlines are built from
// the same boxes, type sizes and gaps as the real thing, so nothing moves when
// the figures arrive.

/**
 * A headline as bars. Each bar sits in a line set in the headline's own type,
 * so it is as tall as a line of the real headline at every size and in both
 * languages. English headlines usually run to two lines and Korean to one;
 * `wideLines` is how many English takes once there is room.
 */
function HeadlineOutline({ wideLines }: { wideLines: 1 | 2 }) {
  const line = 'flex h-[1lh] items-center justify-center'
  return (
    <div className={`mx-auto ${HEADLINE}`} aria-hidden="true">
      <div className={line}>
        <Skeleton className="h-[0.72lh] w-[min(11em,92%)]" />
      </div>
      <div className={`${line} hidden en:flex ${wideLines === 1 ? 'sm:en:hidden' : ''}`}>
        <Skeleton className="h-[0.72lh] w-[min(8em,70%)]" />
      </div>
    </div>
  )
}

/** One line of ordinary text as a bar, as tall as the line it stands for. */
const TextOutline = ({ className }: { className: string }) => (
  <div className="flex h-6 items-center justify-center">
    <Skeleton className={`h-4 ${className}`} />
  </div>
)

/** A train card in outline, with the real card's padding and line heights. */
function CardOutline() {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex h-5 items-center">
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="mt-4 flex h-9 items-center en:h-10">
        <Skeleton className="h-7 w-52" />
      </div>
      <div className="mt-1 flex h-5 items-center">
        <Skeleton className="h-3.5 w-44" />
      </div>
      <Skeleton className="mt-5 h-16 rounded-md" />
      <div className="mt-1 h-[16.5px]" />
    </div>
  )
}

/** The Trains screen in outline: the search, the headline, the line under it and two cards. */
export function TrainSkeleton() {
  const { s } = useLanguage()
  return (
    <div role="status" aria-label={s.loading} className="mt-8 sm:mt-10">
      <Skeleton className="mx-auto h-14 w-full max-w-xl rounded-xl" />
      <div className="mt-10">
        <HeadlineOutline wideLines={1} />
      </div>
      <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-6">
        <TextOutline className="w-72 max-w-full" />
        <div className="flex h-9 items-center">
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <CardOutline />
        <CardOutline />
      </div>
    </div>
  )
}

/** The Places screen in outline: the headline, the line under it, the strip with its key, and the table. */
export function PlacesSkeleton() {
  const { s } = useLanguage()
  return (
    <div role="status" aria-label={s.loading} className="mt-8 sm:mt-10">
      <HeadlineOutline wideLines={2} />
      {/* On a phone the line under the headline wraps to two. */}
      <div className="mt-4 flex flex-col gap-1">
        <TextOutline className="w-40" />
        <div className="sm:hidden">
          <TextOutline className="w-64" />
        </div>
      </div>
      <Skeleton className="mt-8 h-2.5 rounded-full" />
      <div className="mt-2.5 flex h-5 items-center justify-center max-sm:en:h-11">
        <Skeleton className="h-3.5 w-[min(24rem,80%)]" />
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border bg-card">
        <div className="flex h-12 items-center border-b px-4">
          <Skeleton className="h-4 w-36" />
        </div>
        <div className="flex h-[41px] items-center justify-between border-b px-4">
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="h-3.5 w-10" />
        </div>
        {Array.from({ length: 10 }, (_, row) => (
          <div key={row} className="flex h-[49px] items-center justify-between border-b px-4 last:border-b-0">
            <Skeleton className="h-4" style={{ width: `${7 + ((row * 5) % 8)}rem` }} />
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
