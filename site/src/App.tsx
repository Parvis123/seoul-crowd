import { MapPin, TrainFront } from 'lucide-react'
import { Suspense, lazy } from 'react'

import { About } from '@/components/about'
import { LanguageToggle } from '@/components/language-toggle'
import { PageSkeleton } from '@/components/page-skeleton'
import { ThemeMenu } from '@/components/theme-menu'
import { TrainScreen } from '@/components/train-screen'
import { Toaster } from '@/components/ui/sonner'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { setAddress, useAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'

// Trains is the first screen, so it comes with the page. Places loads when it is opened.
const PlacesScreen = lazy(() => import('@/components/places-screen').then((module) => ({ default: module.PlacesScreen })))

/**
 * The page: a header, two screens and nothing else. Trains comes first, because
 * the question the site answers is "is it hell-train time at my station?".
 * Places is the second screen, for looking around.
 * Which screen, station and place are open lives in the address.
 */
function App() {
  const { s } = useLanguage()
  const address = useAddress()
  const screen = address.get('view') === 'places' ? 'places' : 'trains'

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3">
          <a
            href={import.meta.env.BASE_URL}
            onClick={(event) => {
              event.preventDefault()
              setAddress({ view: null, station: null, place: null }, { push: true })
            }}
            className="font-wordmark shrink-0 text-base whitespace-nowrap transition-opacity hover:opacity-75 sm:text-2xl ko:text-xl sm:ko:text-3xl"
          >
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
              <ToggleGroupItem value="trains" aria-label={s.navTrains} className="px-2.5 max-sm:h-10 sm:px-3">
                <TrainFront />
                <span className="max-sm:hidden">{s.navTrains}</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="places" aria-label={s.navPlaces} className="px-2.5 max-sm:h-10 sm:px-3">
                <MapPin />
                <span className="max-sm:hidden">{s.navPlaces}</span>
              </ToggleGroupItem>
            </ToggleGroup>
            <LanguageToggle />
            <ThemeMenu />
          </div>
        </header>

        {screen === 'trains' ? (
          <TrainScreen stationKey={address.get('station')} />
        ) : (
          <Suspense fallback={<PageSkeleton />}>
            <PlacesScreen placeCode={address.get('place')} />
          </Suspense>
        )}
        <About />
      </main>
      <Toaster />
    </>
  )
}

export default App
