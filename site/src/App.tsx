import { MapPin, TrainFront, TriangleAlert } from 'lucide-react'
import { Suspense, lazy, useEffect } from 'react'

import { useNetwork, usePlaces, useStations } from '@/api/queries'
import { About } from '@/components/about'
import { LanguageToggle } from '@/components/language-toggle'
import { PageSkeleton } from '@/components/page-skeleton'
import { PlacesScreen } from '@/components/places-screen'
import { ThemeMenu } from '@/components/theme-menu'
import { TrainScreen } from '@/components/train-screen'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Toaster } from '@/components/ui/sonner'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { openedPanel, setAddress, useAddress } from '@/lib/address'
import { setHomeStation, useHomeStation } from '@/lib/home'
import { useLanguage } from '@/lib/i18n'
import type { Place } from '@/model/place'
import type { Station } from '@/model/station'

// The place panel is only needed once a place is opened, so it loads on its own.
const PlaceSheet = lazy(() => import('@/components/place-sheet').then((module) => ({ default: module.PlaceSheet })))

/**
 * The page: two screens and nothing else. Trains comes first, because the
 * question the site answers is "is it hell-train time at my station?".
 * Places is the second screen, for looking around.
 * Which screen, station and place are open lives in the address.
 */
function App() {
  const { lang, s } = useLanguage()
  const places = usePlaces()
  const stations = useStations()
  const network = useNetwork()
  const address = useAddress()
  const home = useHomeStation()

  const screen = address.get('view') === 'places' ? 'places' : 'trains'
  // The station in the address wins. Without one, the site opens on the station the reader chose last time.
  const station = network?.stations?.get(address.get('station') ?? home ?? '') ?? null
  const place = network?.places.get(address.get('place') ?? '') ?? null

  const chooseStation = (next: Station) => {
    setHomeStation(next.key)
    setAddress({ station: next.key, view: null, place: null })
  }
  // Opening a place adds a step to the browser's history, so Back closes its panel.
  const openPlace = (next: Place) => setAddress({ place: next.code }, { push: !address.has('place'), panel: true })
  const closePlace = () => (openedPanel() ? window.history.back() : setAddress({ place: null }))

  // The browser tab names what is open, which is also what a bookmark or shared link is called.
  const openName = (screen === 'places' ? place : station)?.name(lang)
  useEffect(() => {
    document.title = openName ? `${openName} · ${s.title}` : s.title
  }, [openName, s])

  const failed = places.isError || stations.isError
  const ready = network?.stations ? network : null

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="flex items-center justify-between gap-2">
          <a
            href={import.meta.env.BASE_URL}
            onClick={(event) => {
              event.preventDefault()
              setAddress({ view: null, station: null, place: null }, { push: true })
            }}
            className="shrink-0 rounded-full border px-2.5 py-1 font-display text-base whitespace-nowrap transition-colors hover:bg-accent en:text-lg sm:px-4 sm:text-xl sm:en:text-2xl"
          >
            {s.title}
          </a>
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <ToggleGroup
              type="single"
              variant="outline"
              spacing={0}
              value={screen}
              onValueChange={(next) => next && setAddress({ view: next === 'places' ? 'places' : null, place: null })}
              aria-label={s.navLabel}
            >
              <ToggleGroupItem value="trains" aria-label={s.navTrains} className="px-2.5 sm:px-3">
                <TrainFront />
                <span className="max-sm:hidden">{s.navTrains}</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="places" aria-label={s.navPlaces} className="px-2.5 sm:px-3">
                <MapPin />
                <span className="max-sm:hidden">{s.navPlaces}</span>
              </ToggleGroupItem>
            </ToggleGroup>
            <LanguageToggle />
            <ThemeMenu />
          </div>
        </header>

        {failed && !ready && (
          <Alert variant="destructive" className="mt-10">
            <TriangleAlert />
            <AlertTitle>{s.loadFailedTitle}</AlertTitle>
            <AlertDescription>{s.loadFailedBody}</AlertDescription>
          </Alert>
        )}
        {!failed && !ready && <PageSkeleton />}

        {ready && screen === 'trains' && <TrainScreen network={ready} station={station} onChoose={chooseStation} />}
        {ready && screen === 'places' && <PlacesScreen places={ready.places} onSelect={openPlace} />}
        {ready && <About />}
      </main>

      <Suspense fallback={null}>
        <PlaceSheet place={screen === 'places' ? place : null} onClose={closePlace} />
      </Suspense>
      <Toaster />
    </>
  )
}

export default App
