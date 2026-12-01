import { Suspense, lazy, useState } from 'react'

import { Headline } from '@/components/headline'
import { NowList } from '@/components/now-list'
import { MAP_SIZE } from '@/components/page-skeleton'
import { Skeleton } from '@/components/ui/skeleton'
import { useNearby } from '@/hooks/use-nearby'
import { formatPeople, useLanguage } from '@/lib/i18n'
import { Measure } from '@/model/measure'
import type { Network } from '@/model/network'
import type { Place } from '@/model/place'
import type { Station } from '@/model/station'

// The map library is large, so it loads on its own after the page appears.
const CityMap = lazy(() => import('@/components/map/city-map').then((module) => ({ default: module.CityMap })))

const SHOWN = 5

/**
 * The second screen: how crowded the city's busy places are, on a map that can
 * play the forecast, with two short lists. Only places the site can put on the
 * map are shown.
 */
export function PlacesScreen({ network, open, onSelect }: { network: Network; open: Place | null; onSelect: (item: Place | Station) => void }) {
  const { lang, s } = useLanguage()
  const nearby = useNearby(network)
  // How many hours into the city's forecast the map and headline are showing. 0 is now.
  const [step, setStep] = useState(0)
  const places = network.placed

  // Against each place's own usual once there is enough history, and by head count until then.
  const usual = Measure.usual.covers(places.places)
  const ranked = (usual ? Measure.usual : Measure.people).rank(places.places)
  const percent = (place: Place) => Math.round((place.versusUsual ?? 0) * 100)
  const detail = usual
    ? (place: Place) => s.usualDetail(percent(place), formatPeople(lang, place.people), formatPeople(lang, place.usual?.people ?? 0))
    : undefined

  return (
    <div className="animate-in duration-500 fade-in">
      <div className="mt-8 sm:mt-10">
        <Headline places={places} step={step} />
      </div>
      <section className="mt-8">
        <Suspense fallback={<Skeleton className={MAP_SIZE} />}>
          <CityMap network={network} selected={open} here={nearby.here} step={step} journey={null} onStep={setStep} onSelect={onSelect} onLocate={nearby.locate} />
        </Suspense>
      </section>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <NowList
          title={usual ? s.busierThanUsual : s.mostPeople}
          description={usual ? s.busierHint : s.mostPeopleHint}
          places={ranked.slice(0, SHOWN)}
          detail={detail}
          onSelect={onSelect}
        />
        <NowList
          title={usual ? s.quieterThanUsual : s.fewestPeople}
          description={usual ? s.quieterHint : s.fewestPeopleHint}
          places={ranked.slice(-SHOWN).reverse()}
          detail={detail}
          onSelect={onSelect}
        />
      </div>
    </div>
  )
}
