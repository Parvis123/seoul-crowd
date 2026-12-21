import { Skeleton } from '@/components/ui/skeleton'
import { useLanguage } from '@/lib/i18n'
import type { Shape } from '@/lib/shape'

// Each screen in outline while its figures load. The outlines are built from
// the same boxes, type sizes and gaps as the real thing, so nothing moves when
// the figures arrive.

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
      <div className={`mt-1.5 h-[101px] rounded-none ${PLATE_BAR}`} />
      <div className="-mt-1 h-4" />
    </div>
  )
}

/** The name board in outline: the band, the name in both languages, a key for each line, the row of neighbours and the search at its foot. */
function BoardOutline({ rows }: Pick<Shape, 'rows'>) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <Skeleton className="h-3 rounded-none" />
      <div className="flex flex-col items-center gap-1 pt-[18px]">
        <div className="flex h-[30px] items-center">
          <Skeleton className="h-6 w-36" />
        </div>
        <Skeleton className="h-[13px] w-10" />
      </div>
      <div className="flex justify-center gap-2 px-3 pt-4">
        {Array.from({ length: rows }, (_, key) => (
          <Skeleton key={key} className={`h-11 flex-1 rounded-lg sm:max-w-44 ${rows === 1 ? 'max-w-[31.5%]' : ''}`} />
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-2.5 pt-3.5">
        <Skeleton className="ml-1 h-3.5 w-20" />
        <Skeleton className="size-[38px] rounded-full" />
        <Skeleton className="mr-1 h-3.5 w-20 justify-self-end" />
      </div>
      <div className="mt-2.5 flex h-[55px] items-center gap-2.5 border-t px-3.5">
        <Skeleton className="size-5" />
        <Skeleton className="h-4 w-36" />
      </div>
    </div>
  )
}

/** The Trains screen in outline: the name board, the note and the hint under it, and a plate for each direction. `shape` is what the station had last time. */
export function TrainSkeleton({ shape }: { shape: Shape }) {
  const { s } = useLanguage()
  return (
    <div role="status" aria-label={s.loading}>
      <BoardOutline rows={shape.rows} />
      <div className="mt-6 flex h-6 items-center justify-center">
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="mt-1 flex h-[17px] items-center justify-center">
        <Skeleton className="h-3 w-60 max-w-full" />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {Array.from({ length: shape.plates }, (_, plate) => (
          <PlateOutline key={plate} />
        ))}
      </div>
    </div>
  )
}

/** One of the two list plates on Places in outline: its title, the sentence under it, then five places. */
function ListOutline() {
  return (
    <div className="flex flex-col rounded-lg bg-plate px-4 pt-4 pb-1">
      {/* The title's line is 1.1 times its size: 22px in English, 24px in Korean. The sentence takes one line on all but the narrowest phones. */}
      <div className="pb-3">
        <div className="flex h-[24.2px] items-center ko:h-[26.4px]">
          <div className={`h-5 w-32 ${PLATE_BAR}`} />
        </div>
        <div className="mt-1 flex h-[18px] items-center">
          <div className={`h-3.5 w-56 max-w-full ${PLATE_BAR}`} />
        </div>
      </div>
      {Array.from({ length: 5 }, (_, row) => (
        // A place's name and the line under it, with the real row's rule and padding.
        <div key={row} className="flex items-center justify-between gap-3 border-t border-plate-rule py-[9px]">
          <div className="flex flex-col gap-0.5">
            <div className="flex h-[21px] items-center">
              <div className={`h-4 ${PLATE_BAR}`} style={{ width: `${7 + ((row * 5) % 6)}rem` }} />
            </div>
            <div className="flex h-[17px] items-center">
              <div className={`h-3 w-28 ${PLATE_BAR}`} />
            </div>
          </div>
          <div className={`h-4 w-4 ${PLATE_BAR}`} />
        </div>
      ))}
    </div>
  )
}

/** The Seoul board in outline: the band, the name in both languages, the four counts and the search at its foot. */
function SeoulBoardOutline() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <Skeleton className="h-3 rounded-none" />
      <div className="flex flex-col items-center gap-1 pt-[18px]">
        <div className="flex h-[30px] items-center">
          <Skeleton className="h-6 w-24" />
        </div>
        <Skeleton className="h-[13px] w-10" />
      </div>
      {/* Four across on a phone. With room they gather under the name, as the counts do. */}
      <div className="grid grid-cols-4 gap-x-2 px-2.5 pt-2.5 pb-2 sm:flex sm:justify-center sm:gap-x-5">
        {Array.from({ length: 4 }, (_, index) => (
          // Each count is a key, with a key's padding and room under it for the line that marks it pressed.
          <div key={index} className="flex flex-col gap-1 border-b-[3px] px-1.5 pt-2 pb-[5px] sm:w-32">
            <div className="flex h-6 items-center">
              <Skeleton className="h-5 w-10" />
            </div>
            {/* On a phone the longer English level names take two lines. */}
            <div className="flex h-[15px] items-center max-sm:en:h-[30px]">
              <Skeleton className="h-3 w-14 max-w-full" />
            </div>
          </div>
        ))}
      </div>
      {/* The search: a 54px field under a rule. */}
      <div className="flex h-[55px] items-center border-t px-3.5">
        <Skeleton className="h-4 w-40" />
      </div>
    </div>
  )
}

/** The Places screen in outline: the Seoul board, the time of the reading and the two list plates. */
export function PlacesSkeleton() {
  const { s } = useLanguage()
  return (
    <div role="status" aria-label={s.loading}>
      <SeoulBoardOutline />
      <div className="mt-5 flex h-[22px] items-center justify-center">
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <ListOutline />
        <ListOutline />
      </div>
    </div>
  )
}
