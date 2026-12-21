import { Suspense, lazy } from 'react'

import { CrowdMark } from '@/components/crowd-mark'
import { LanguageButton } from '@/components/language-button'
import type { Screen } from '@/components/screen-switch'
import { ThemeSwitch } from '@/components/theme-switch'
import { setAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'

// The language menu brings a dropdown and its positioning code, so it loads right after the page is up.
const LanguageMenu = lazy(() => import('@/components/language-menu').then((module) => ({ default: module.LanguageMenu })))

const REPOSITORY = 'https://github.com/Parvis123/seoul-crowd'

/**
 * The foot of every page. The page has no header, so the site's name is here, with the language and the
 * theme beside it, out of the way of the answer. Under them: where that screen's own numbers come from, and the code.
 */
export function About({ screen }: { screen: Screen }) {
  const { s } = useLanguage()
  return (
    <footer className="mt-7 flex flex-col gap-2 border-t pt-3 text-[13px] leading-[19px] text-muted-foreground">
      <div className="flex items-center justify-between gap-3">
        <a
          href={`${import.meta.env.BASE_URL}?view=home`}
          onClick={(event) => {
            event.preventDefault()
            // The site's name always leads back to the reader's own station, from a neighbour's or from Places.
            setAddress({ view: 'home', station: null, place: null }, { push: true })
            window.scrollTo({ top: 0 })
          }}
          className="font-wordmark flex h-11 shrink-0 items-center gap-[7px] text-[15px] whitespace-nowrap text-foreground transition-opacity hover:opacity-75 ko:text-[19px]"
        >
          <CrowdMark className="h-[26px] w-auto" />
          {s.title}
        </a>
        <div className="flex items-center gap-2">
          {/* The menu's own button, not yet working, so the foot does not shift when the menu arrives. */}
          <Suspense fallback={<LanguageButton disabled aria-hidden="true" className="disabled:opacity-100" />}>
            <LanguageMenu />
          </Suspense>
          <ThemeSwitch />
        </div>
      </div>
      <p className="max-w-2xl break-keep">{screen === 'trains' ? s.aboutTrains : s.aboutPlaces}</p>
      <a href={REPOSITORY} target="_blank" rel="noreferrer" className="flex min-h-11 items-center self-start font-semibold text-foreground underline underline-offset-[3px]">
        {s.howCode}
      </a>
    </footer>
  )
}
