import { CodeXml } from 'lucide-react'
import { Suspense, lazy } from 'react'

import { About } from '@/components/about'
import { CrowdMark } from '@/components/crowd-mark'
import { ErrorBoundary } from '@/components/error-boundary'
import { KEY, LanguageButton } from '@/components/language-button'
import { PlacesSkeleton } from '@/components/page-skeleton'
import { ScreenSwitch } from '@/components/screen-switch'
import { ThemeSwitch } from '@/components/theme-switch'
import { TrainScreen } from '@/components/train-screen'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { useThemeColor } from '@/hooks/use-theme-color'
import { setAddress, useAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'

const REPOSITORY = 'https://github.com/Parvis123/seoul-crowd'

// Trains is the first screen, so it comes with the page. Places loads when it is opened, and the
// language menu, which brings a dropdown and its positioning code, right after the page is up.
const LanguageMenu = lazy(() => import('@/components/language-menu').then((module) => ({ default: module.LanguageMenu })))
const PlacesScreen = lazy(() => import('@/components/places-screen').then((module) => ({ default: module.PlacesScreen })))

/**
 * The page, laid out as the phone app is: a header with the site's name and
 * what belongs to the whole site (the code, the language, the theme), then a
 * board, and the switch between the two screens at the foot of the window.
 * Trains comes first, because the question the site answers is
 * "how full is my train?". Places is the second screen, for looking around.
 * Which screen, station and place are open lives in the address. `?view=home`
 * is the reader's own station, which the site's name and pressing Trains again lead back to.
 */
function App() {
  const { s } = useLanguage()
  const address = useAddress()
  const view = address.get('view')
  const screen = view === 'places' ? 'places' : 'trains'
  useThemeColor()

  return (
    <>
      {/* The room at the foot is the switch's strip, so the last line of the page clears it. */}
      <div className="mx-auto max-w-5xl px-4 pt-3.5 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-12 sm:px-6 sm:pt-10">
        <header className="flex items-center justify-between gap-2.5">
          <a
            href={`${import.meta.env.BASE_URL}?view=home`}
            onClick={(event) => {
              event.preventDefault()
              // The site's name always leads back to the reader's own station, from a neighbour's or from Places.
              setAddress({ view: 'home', station: null, place: null }, { push: true })
            }}
            className="font-wordmark flex h-11 shrink-0 items-center gap-[7px] text-[15px] whitespace-nowrap transition-opacity hover:opacity-75 sm:gap-2.5 sm:text-2xl ko:text-[19px] sm:ko:text-3xl"
          >
            <CrowdMark className="h-[26px] w-auto sm:h-[1.5em] sm:ko:h-[1.25em]" />
            {s.title}
          </a>
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <ScreenSwitch screen={screen} at="head" />
            {/* A narrow window has room for the sign alone. The words are its name there. */}
            <Button asChild variant="outline" className={`${KEY} w-11 gap-2 px-0 text-[13px] font-extrabold lg:w-auto lg:px-3`}>
              <a href={REPOSITORY} target="_blank" rel="noreferrer" aria-label={s.howCode} title={s.howCode}>
                <CodeXml className="size-5" />
                <span className="max-lg:hidden">{s.howCode}</span>
              </a>
            </Button>
            {/* The menu's own button, not yet working, so the header does not shift when the menu arrives. */}
            <Suspense fallback={<LanguageButton disabled aria-hidden="true" className="disabled:opacity-100" />}>
              <LanguageMenu />
            </Suspense>
            <ThemeSwitch />
          </div>
        </header>

        {/* The screen is the page's main part. The header, the foot and the switch are its neighbours, not inside it. */}
        <main className="mt-[18px] sm:mt-10">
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
      <ScreenSwitch screen={screen} at="foot" />
      <Toaster />
    </>
  )
}

export default App
