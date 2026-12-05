import type { Screen } from '@/components/screen-switch'
import { useLanguage } from '@/lib/i18n'

const REPOSITORY = 'https://github.com/Parvis123/seoul-crowd'

/** The foot of every page: where that screen's own numbers come from, and the code. */
export function About({ screen }: { screen: Screen }) {
  const { s } = useLanguage()
  return (
    <footer className="mt-7 flex flex-col gap-1 border-t pt-4 text-[13px] leading-[19px] text-muted-foreground">
      <p className="max-w-2xl break-keep">{screen === 'trains' ? s.aboutTrains : s.aboutPlaces}</p>
      <a href={REPOSITORY} target="_blank" rel="noreferrer" className="flex min-h-11 items-center self-start font-semibold text-foreground underline underline-offset-[3px]">
        {s.howCode}
      </a>
    </footer>
  )
}
