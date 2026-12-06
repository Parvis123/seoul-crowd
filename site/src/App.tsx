import { Suspense, lazy } from 'react'

import { About } from '@/components/about'
import { CrowdMark } from '@/components/crowd-mark'
import { ErrorBoundary } from '@/components/error-boundary'
import { LanguageButton } from '@/components/language-button'
import { PlacesSkeleton } from '@/components/page-skeleton'
import { ScreenSwitch } from '@/components/screen-switch'
import { ThemeSwitch } from '@/components/theme-switch'
import { TrainScreen } from '@/components/train-screen'
import { Toaster } from '@/components/ui/sonner'
import { useThemeColor } from '@/hooks/use-theme-color'
import { setAddress, useAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'

// Trains is the first screen, so it comes with the page. Places loads when it is opened, and the
// language menu, which brings a dropdown and its positioning code, right after the page is up.
const LanguageMenu = lazy(() => import('@/components/language-menu').then((module) => ({ default: module.LanguageMenu })))
const PlacesScreen = lazy(() => import('@/components/places-screen').then((module) => ({ default: module.PlacesScreen })))

/**
 * The page: a header, two screens and nothing else. Trains comes first, because
 * the question the site answers is "is it hell-train time at my station?".
 * Places is the second screen, for looking around.
 * Which screen, station and place are open lives in the address. `?view=home`
 * is the Trains screen's own first page, the question, which the site's name links to.
 */
function App() {
  const { s } = useLanguage()
  const address = useAddress()
  const view = address.get('view')
  const screen = view === 'places' ? 'places' : 'trains'
  useThemeColor()

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 pt-3.5 pb-7 sm:px-6 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-3">
          <a
            href={`${import.meta.env.BASE_URL}?view=home`}
            onClick={(event) => {
              event.preventDefault()
              // The site's name always leads back to the reader's own station, from a neighbour's or from Places.
              setAddress({ view: 'home', station: null, place: null }, { push: true })
            }}
            className="font-wordmark flex h-11 shrink-0 items-center gap-[7px] text-[15px] whitespace-nowrap transition-opacity hover:opacity-75 sm:gap-2.5 sm:text-2xl ko:text-[19px] sm:ko:text-3xl"
          >
            {/* On the narrowest phones the name and the controls fill the row, so the mark steps aside. */}
            <CrowdMark className="h-[26px] w-auto max-[389px]:hidden sm:h-[1.5em] sm:ko:h-[1.25em]" />
            {s.title}
          </a>
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <ScreenSwitch screen={screen} />
            {/* The menu's own button, not yet working, so the header does not shift when the menu arrives. */}
            <Suspense fallback={<LanguageButton disabled aria-hidden="true" className="disabled:opacity-100" />}>
              <LanguageMenu />
            </Suspense>
            <ThemeSwitch />
          </div>
        </header>

        {/* The screen is the page's main part. The header and the foot are its neighbours, not inside it. */}
        <main>
          <ErrorBoundary key={screen}>
            {screen === 'trains' ? (
              <TrainScreen stationKey={address.get('station')} atStart={view === 'home'} />
            ) : (
              <Suspense fallback={<PlacesSkeleton />}>
                <PlacesScreen placeCode={address.get('place')} />
              </Suspense>
            )}
          </ErrorBoundary>
        </main>
        <About screen={screen} />
      </div>
      <Toaster />
    </>
  )
}

export default App
