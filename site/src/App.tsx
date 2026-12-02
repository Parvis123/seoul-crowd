import { MapPin, Moon, Sun, TrainFront } from 'lucide-react'
import { Suspense, lazy } from 'react'

import { About } from '@/components/about'
import { CrowdMark } from '@/components/crowd-mark'
import { ErrorBoundary } from '@/components/error-boundary'
import { LanguageToggle } from '@/components/language-toggle'
import { PlacesSkeleton } from '@/components/page-skeleton'
import { TrainScreen } from '@/components/train-screen'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useThemeColor } from '@/hooks/use-theme-color'
import { setAddress, useAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'

// Trains is the first screen, so it comes with the page. Places loads when it is opened, and the
// theme menu, which brings a dropdown and its positioning code, right after the page is up.
const ThemeMenu = lazy(() => import('@/components/theme-menu').then((module) => ({ default: module.ThemeMenu })))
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
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3">
          <a
            href={`${import.meta.env.BASE_URL}?view=home`}
            onClick={(event) => {
              event.preventDefault()
              // The site's name always leads to the first screen, the question, even once a station is remembered.
              setAddress({ view: 'home', station: null, place: null }, { push: true })
            }}
            className="font-wordmark flex shrink-0 items-center gap-1.5 text-base whitespace-nowrap transition-opacity hover:opacity-75 sm:gap-2.5 sm:text-2xl ko:text-xl sm:ko:text-3xl"
          >
            {/* On the narrowest phones the name and the controls fill the row, so the mark steps aside. */}
            <CrowdMark className="h-[1.5em] w-auto max-[389px]:hidden ko:h-[1.25em]" />
            {s.title}
          </a>
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <ToggleGroup
              type="single"
              variant="outline"
              spacing={0}
              value={screen}
              onValueChange={(next) => next && setAddress({ view: next === 'places' ? 'places' : null, place: null })}
              aria-label={s.navLabel}
            >
              <ToggleGroupItem
                value="trains"
                aria-label={s.navTrains}
                // Tapping Trains while already on it goes to the first screen, the way a tab bar in an app does.
                onClick={() => screen === 'trains' && setAddress({ view: 'home', station: null }, { push: true })}
                className="px-2.5 max-sm:h-10 sm:px-3"
              >
                <TrainFront />
                <span className="max-sm:hidden">{s.navTrains}</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="places" aria-label={s.navPlaces} className="px-2.5 max-sm:h-10 sm:px-3">
                <MapPin />
                <span className="max-sm:hidden">{s.navPlaces}</span>
              </ToggleGroupItem>
            </ToggleGroup>
            <LanguageToggle />
            <Suspense
              fallback={
                // The menu's own button, not yet working, so the header does not shift when the menu arrives.
                <Button variant="outline" size="icon" disabled aria-hidden="true" className="max-sm:size-10 disabled:opacity-100">
                  <Sun className="dark:hidden" />
                  <Moon className="hidden dark:block" />
                </Button>
              }
            >
              <ThemeMenu />
            </Suspense>
          </div>
        </header>

        <ErrorBoundary key={screen}>
          {screen === 'trains' ? (
            <TrainScreen stationKey={address.get('station')} atStart={view === 'home'} />
          ) : (
            <Suspense fallback={<PlacesSkeleton />}>
              <PlacesScreen placeCode={address.get('place')} />
            </Suspense>
          )}
        </ErrorBoundary>
        <About />
      </main>
      <Toaster />
    </>
  )
}

export default App
