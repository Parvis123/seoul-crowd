/**
 * The site's mark: five people, one in each crowd colour, the same drawing as
 * the app icon. It is decoration beside the site's name, so it is hidden from
 * screen readers. The two in front are ringed in the page's own background, so
 * they stand clear of the three behind in either theme.
 */
export function CrowdMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="24 37 102 91" aria-hidden="true" className={className}>
      <circle cx="40" cy="50" r="11" fill="var(--level-0)" />
      <path d="M26 124V79a14 14 0 0 1 28 0V124Z" fill="var(--level-0)" />
      <circle cx="75" cy="50" r="11" fill="var(--level-1)" />
      <path d="M61 124V79a14 14 0 0 1 28 0V124Z" fill="var(--level-1)" />
      <circle cx="110" cy="50" r="11" fill="var(--level-2)" />
      <path d="M96 124V79a14 14 0 0 1 28 0V124Z" fill="var(--level-2)" />
      <circle cx="57" cy="80" r="16" fill="var(--background)" />
      <path d="M37 126V114a20 20 0 0 1 40 0V126Z" fill="var(--background)" />
      <circle cx="57" cy="80" r="13" fill="var(--level-3)" />
      <path d="M40 126V114a17 17 0 0 1 34 0V126Z" fill="var(--level-3)" />
      <circle cx="93" cy="80" r="16" fill="var(--background)" />
      <path d="M73 126V114a20 20 0 0 1 40 0V126Z" fill="var(--background)" />
      <circle cx="93" cy="80" r="13" fill="var(--level-0)" />
      <path d="M76 126V114a17 17 0 0 1 34 0V126Z" fill="var(--level-0)" />
    </svg>
  )
}
