import { MapPin, TrainFront } from 'lucide-react'
import { ToggleGroup } from 'radix-ui'

import { setAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'

export type Screen = 'trains' | 'places'

const ITEM =
  'relative z-10 inline-flex items-center justify-center gap-1 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=on]:text-foreground sm:px-3 [&_svg]:size-4 [&_svg]:shrink-0'

/**
 * The switch between the two screens, Trains and Places. Both halves are the
 * same width, and the highlight slides from one to the other, so the pair
 * reads as one control with two positions.
 */
export function ScreenSwitch({ screen }: { screen: Screen }) {
  const { s } = useLanguage()
  return (
    <ToggleGroup.Root
      type="single"
      value={screen}
      onValueChange={(next) => next && setAddress({ view: next === 'places' ? 'places' : null, place: null })}
      aria-label={s.navLabel}
      className="relative grid h-8 shrink-0 grid-cols-2 rounded-lg border bg-background p-0.5 max-sm:h-10 dark:border-input dark:bg-input/30"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-0.125rem)] rounded-md bg-muted transition-transform duration-300 ease-out motion-reduce:transition-none ${screen === 'places' ? 'translate-x-full' : ''}`}
      />
      <ToggleGroup.Item
        value="trains"
        aria-label={s.navTrains}
        // Tapping Trains while already on it goes to the first screen, the way a tab bar in an app does.
        onClick={() => screen === 'trains' && setAddress({ view: 'home', station: null }, { push: true })}
        className={ITEM}
      >
        <TrainFront />
        <span className="max-sm:hidden">{s.navTrains}</span>
      </ToggleGroup.Item>
      <ToggleGroup.Item value="places" aria-label={s.navPlaces} className={ITEM}>
        <MapPin />
        <span className="max-sm:hidden">{s.navPlaces}</span>
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  )
}
