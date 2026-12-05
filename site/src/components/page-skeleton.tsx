import { HEADLINE, TRAIN_HEADLINE } from '@/components/headline-style'
import { Skeleton } from '@/components/ui/skeleton'
import { useLanguage } from '@/lib/i18n'

// Each screen in outline while its figures load. The outlines are built from
// the same boxes, type sizes and gaps as the real thing, so nothing moves when
// the figures arrive.

/**
 * A headline as bars. Each bar sits in a line set in the headline's own type,
 * so it is as tall as a line of the real headline at every size and in both
 * languages. English headlines usually run to two lines and Korean to one;
 * `wideLines` is how many English takes once there is room. On a phone a
 * Korean headline that names a crowded place takes two as well, which is what
 * `koPhoneLines` is for.
 */
function HeadlineOutline({ wideLines, koPhoneLines = 1 }: { wideLines: 1 | 2; koPhoneLines?: 1 | 2 }) {
  const line = 'flex h-[1lh] items-center justify-center'
  return (
    <div className={`mx-auto ${HEADLINE}`} aria-hidden="true">
      <div className={line}>
        <Skeleton className="h-[0.72lh] w-[min(11em,92%)]" />
      </div>
      <div className={`${line} hidden en:flex ${wideLines === 1 ? 'sm:en:hidden' : ''} ${koPhoneLines === 2 ? 'max-sm:ko:flex' : ''}`}>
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

/** A bar on a sign plate, where the page's own grey would not show. */
const PLATE_BAR = 'animate-pulse rounded-md bg-plate-rule motion-reduce:animate-none'

/** A direction plate in outline, with the real plate's padding, gaps and line heights. */
function PlateOutline() {
  return (
    <div className="flex flex-col gap-2.5 rounded-lg bg-plate px-4 pt-4 pb-3">
      <div className="flex h-[22px] items-center">
        <div className={`h-4 w-44 ${PLATE_BAR}`} />
      </div>
      <div className="mt-1 flex h-[30px] items-center ko:h-[34px]">
        <div className={`h-6 w-48 ko:h-7 ${PLATE_BAR}`} />
      </div>
      <div className="flex h-5 items-center">
        <div className={`h-3.5 w-40 ${PLATE_BAR}`} />
      </div>
      {/* The chart and the track under it, then the room its four times take. */}
      <div className={`mt-1.5 h-[65px] rounded-none ${PLATE_BAR}`} />
      <div className="-mt-1 h-4" />
    </div>
  )
}

/** The name board in outline, for a station on one line: the band, the name in both languages, the row of neighbours and the way to another station. */
function BoardOutline() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <Skeleton className="h-3 rounded-none" />
      <div className="flex flex-col items-center gap-1 pt-[18px]">
        <div className="flex h-[30px] items-center">
          <Skeleton className="h-6 w-36" />
        </div>
        <Skeleton className="h-[13px] w-10" />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-2.5 pt-3.5">
        <Skeleton className="ml-1 h-3.5 w-20" />
        <Skeleton className="size-[38px] rounded-full" />
        <Skeleton className="mr-1 h-3.5 w-20 justify-self-end" />
      </div>
      <div className="flex h-14 items-center justify-center pt-1 pb-2">
        <Skeleton className="h-4 w-32" />
      </div>
    </div>
  )
}

/** The Trains screen in outline: the name board, the headline, the line under it and two plates. */
export function TrainSkeleton() {
  const { s } = useLanguage()
  const line = 'flex h-[1lh] items-center justify-center'
  return (
    <div role="status" aria-label={s.loading} className="mt-[18px] sm:mt-10">
      <BoardOutline />
      <div className="mt-7 flex flex-col gap-2.5">
        {/* On a phone the headline takes two lines in either language. */}
        <div className={TRAIN_HEADLINE} aria-hidden="true">
          <div className={line}>
            <Skeleton className="h-[0.72lh] w-[min(6em,100%)]" />
          </div>
          <div className={`${line} sm:hidden`}>
            <Skeleton className="h-[0.72lh] w-[3em]" />
          </div>
        </div>
        {/* The note: two lines on a phone, one sentence each, and one line with room. */}
        <div>
          <div className="flex h-[22px] items-center justify-center">
            <Skeleton className="h-4 w-64 max-w-full sm:w-96" />
          </div>
          <div className="flex h-[22px] items-center justify-center sm:hidden">
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      </div>
      <div className="mt-[22px] grid gap-3 sm:grid-cols-2">
        <PlateOutline />
        <PlateOutline />
      </div>
    </div>
  )
}

/** One of the two short lists on Places in outline: its title row, then five places. */
function ListOutline() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex h-[49px] items-center justify-between border-b px-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-3.5 w-24" />
      </div>
      {Array.from({ length: 5 }, (_, row) => (
        // On a phone each place takes two lines, its name and how many people are there.
        <div key={row} className="flex h-[69px] items-center justify-between border-b px-4 last:h-[68px] last:border-b-0 sm:h-[49px] sm:last:h-12">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4" style={{ width: `${7 + ((row * 5) % 6)}rem` }} />
            <Skeleton className="h-3.5 w-32 sm:hidden" />
          </div>
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      ))}
    </div>
  )
}

/** The Places screen in outline: the headline, the line under it, the strip with its key, the two lists and the search. */
export function PlacesSkeleton() {
  const { s } = useLanguage()
  return (
    <div role="status" aria-label={s.loading} className="mt-8 sm:mt-10">
      <HeadlineOutline wideLines={2} koPhoneLines={2} />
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

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <ListOutline />
        <ListOutline />
      </div>
      <div className="mt-4 flex h-[50px] items-center rounded-xl border bg-card px-4">
        <Skeleton className="h-4 w-36" />
      </div>
    </div>
  )
}
