import { useLanguage } from '@/lib/i18n'

const REPOSITORY = 'https://github.com/Parvis123/seoul-crowd'

/** The foot of every page: where the numbers come from, and the code. */
export function About() {
  const { s } = useLanguage()
  return (
    <footer className="mt-16 flex flex-col gap-3 border-t pt-6 text-sm text-muted-foreground sm:flex-row sm:items-start sm:justify-between sm:gap-10">
      <p className="max-w-2xl text-pretty break-keep">{s.aboutLine}</p>
      <a href={REPOSITORY} target="_blank" rel="noreferrer" className="shrink-0 underline underline-offset-4 hover:text-foreground">
        {s.howCode}
      </a>
    </footer>
  )
}
