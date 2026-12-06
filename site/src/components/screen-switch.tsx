import { ToggleGroup } from 'radix-ui'

import { setAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'

export type Screen = 'trains' | 'places'

// The switch is a dark block, and the chosen side is a white key set into it. The other side's icon is white on the block.
const ITEM =
  'relative z-10 inline-flex h-11 w-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring data-[state=off]:text-white data-[state=on]:text-ink sm:w-auto sm:px-4 dark:data-[state=off]:text-foreground [&_svg]:size-5 [&_svg]:shrink-0'

// The two signs, drawn as the platform's own pictograms are: a train seen head on, and a map pin.
const SIGN = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

const TrainSign = () => (
  <svg {...SIGN}>
    <rect x="5" y="3" width="14" height="14" rx="3" />
    <path d="M5 11h14M9 21l1.5-4M15 21l-1.5-4" />
    <circle cx="9" cy="14" r=".6" />
    <circle cx="15" cy="14" r=".6" />
  </svg>
)

const PlaceSign = () => (
  <svg {...SIGN}>
    <path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
)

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
      className="relative grid h-11 shrink-0 grid-cols-2 rounded-lg bg-plate"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-[3px] left-[3px] w-[calc(50%-6px)] rounded-[3px] bg-white transition-transform duration-300 ease-out motion-reduce:transition-none dark:bg-foreground ${screen === 'places' ? 'translate-x-[calc(100%+6px)]' : ''}`}
      />
      <ToggleGroup.Item
        value="trains"
        aria-label={s.navTrains}
        // Tapping Trains while already on it goes back to the reader's own station, the way a tab bar in an app does.
        onClick={() => screen === 'trains' && setAddress({ view: 'home', station: null }, { push: true })}
        className={ITEM}
      >
        <TrainSign />
        <span className="max-sm:hidden">{s.navTrains}</span>
      </ToggleGroup.Item>
      <ToggleGroup.Item value="places" aria-label={s.navPlaces} className={ITEM}>
        <PlaceSign />
        <span className="max-sm:hidden">{s.navPlaces}</span>
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  )
}
