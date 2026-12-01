import { Skeleton } from '@/components/ui/skeleton'
import { useLanguage } from '@/lib/i18n'

/** The page in outline while the first figures load: a headline, a sentence under it and two cards. */
export function PageSkeleton() {
  const { s } = useLanguage()
  return (
    <div role="status" aria-label={s.loading} className="mt-8 sm:mt-10">
      <Skeleton className="h-9 w-full max-w-md" />
      <Skeleton className="mt-8 h-12 w-[min(30rem,90%)] lg:h-14" />
      <Skeleton className="mt-4 h-4 w-[min(26rem,80%)]" />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Skeleton className="h-52 rounded-xl" />
        <Skeleton className="h-52 rounded-xl" />
      </div>
    </div>
  )
}

/** A side panel in outline, while its code loads. */
export function PanelSkeleton() {
  const { s } = useLanguage()
  return (
    <div role="status" aria-label={s.loading} className="fixed inset-y-0 right-0 z-50 w-full space-y-6 border-l bg-popover p-6 shadow-lg sm:max-w-xl">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-44" />
      <Skeleton className="h-36" />
    </div>
  )
}
