import { Suspense, lazy } from 'react'

import { About } from '@/components/about'
import { ErrorBoundary } from '@/components/error-boundary'
import { PlacesSkeleton } from '@/components/page-skeleton'
import { ScreenSwitch } from '@/components/screen-switch'
import { TrainScreen } from '@/components/train-screen'
import { Toaster } from '@/components/ui/sonner'
import { useThemeColor } from '@/hooks/use-theme-color'
import { useAddress } from '@/lib/address'

// Trains is the first screen, so it comes with the page. Places loads when it is opened.
const PlacesScreen = lazy(() => import('@/components/places-screen').then((module) => ({ default: module.PlacesScreen })))

/**
 * The page, laid out as the phone app is: no header, a board as the first
 * thing on the screen, and the switch between the two screens at the foot of
 * the window. Trains comes first, because the question the site answers is
 * "how full is my train?". Places is the second screen, for looking around.
 * Which screen, station and place are open lives in the address. `?view=home`
 * is the reader's own station, which pressing Trains again leads back to.
 */
function App() {
  const address = useAddress()
  const view = address.get('view')
  const screen = view === 'places' ? 'places' : 'trains'
  useThemeColor()

  return (
    <>
      {/* The room at the foot is the switch's strip, so the last line of the page clears it. */}
      <div className="mx-auto max-w-5xl px-4 pt-3.5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-10">
        {/* The screen is the page's main part. The foot and the switch are its neighbours, not inside it. */}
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
      <ScreenSwitch screen={screen} />
      <Toaster />
    </>
  )
}

export default App
