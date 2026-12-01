import { useLanguage } from '@/lib/i18n'

const REPOSITORY = 'https://github.com/Parvis123/seoul-crowd'

/** Where the numbers come from, folded away at the foot of the page. */
export function About() {
  const { s } = useLanguage()
  return (
    <details className="mt-16 border-t pt-6 text-sm text-muted-foreground">
      <summary className="cursor-pointer font-medium text-foreground">{s.aboutTitle}</summary>
      <div className="mt-3 max-w-2xl space-y-2 text-pretty break-keep">
        {s.about.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <p>
          <a href={REPOSITORY} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-foreground">
            {s.howCode}
          </a>
        </p>
      </div>
    </details>
  )
}
