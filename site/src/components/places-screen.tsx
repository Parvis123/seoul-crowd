import { useState } from 'react'

import { Headline } from '@/components/headline'
import { LevelBadge } from '@/components/level-badge'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/lib/i18n'
import { Place, type PlaceDirectory } from '@/model/place'

const SHOWN = 10

/** The second screen: how crowded the city's busy places are right now, most crowded first. */
export function PlacesScreen({ places, onSelect }: { places: PlaceDirectory; onSelect: (place: Place) => void }) {
  const { lang, s } = useLanguage()
  const [all, setAll] = useState(false)
  const ranked = [...places.places].sort(Place.byCrowding)

  return (
    <div className="animate-in duration-500 fade-in">
      <div className="mt-8 sm:mt-10">
        <Headline places={places} />
      </div>
      <ol className="mt-8 divide-y rounded-xl border bg-card">
        {(all ? ranked : ranked.slice(0, SHOWN)).map((place) => (
          <li key={place.code}>
            <button
              type="button"
              onClick={() => onSelect(place)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{place.name(lang)}</span>
                {place.usualStep !== null && <span className="block text-sm text-muted-foreground">{s.usualWords[place.usualStep]}</span>}
              </span>
              <LevelBadge level={place.level} />
            </button>
          </li>
        ))}
      </ol>
      {!all && ranked.length > SHOWN && (
        <Button variant="outline" className="mt-4" onClick={() => setAll(true)}>
          {s.showAllPlaces(ranked.length)}
        </Button>
      )}
    </div>
  )
}
