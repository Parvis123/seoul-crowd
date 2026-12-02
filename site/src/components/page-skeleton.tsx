import { Skeleton } from '@/components/ui/skeleton'
import { useLanguage } from '@/lib/i18n'

/** A screen in outline while its figures load: the search, a headline, a sentence under it and two cards. */
export function PageSkeleton() {
  const { s } = useLanguage()
  return (
    <div role="status" aria-label={s.loading} className="mt-8 sm:mt-10">
      <Skeleton className="mx-auto h-14 w-full max-w-xl rounded-xl" />
      <Skeleton className="mx-auto mt-10 h-12 w-[min(30rem,90%)] lg:h-14" />
      <Skeleton className="mx-auto mt-4 h-4 w-[min(26rem,80%)]" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-52 rounded-xl" />
        <Skeleton className="h-52 rounded-xl" />
      </div>
    </div>
  )
}
