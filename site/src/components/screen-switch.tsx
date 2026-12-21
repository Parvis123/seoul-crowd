import { ToggleGroup } from 'radix-ui'

import { setAddress } from '@/lib/address'
import { useLanguage } from '@/lib/i18n'

export type Screen = 'trains' | 'places'

// The switch is a dark block, and the chosen side is a white key set into it. The other side's words are white on the block.
const ITEM =
  'relative z-10 inline-flex h-full cursor-pointer items-center justify-center gap-2 rounded-lg text-[15px] font-bold whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring data-[state=off]:text-white data-[state=on]:text-ink dark:data-[state=off]:text-foreground [&_svg]:size-5 [&_svg]:shrink-0'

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
 *
 * It is drawn in two places and shown in one. On a phone it is on a strip
 * fixed to the foot of the window, where a thumb reaches it. From 768px it is
 * in the header, where a pointer looks for it, and the strip is gone.
 */
export function ScreenSwitch({ screen, at }: { screen: Screen; at: 'head' | 'foot' }) {
  const { s } = useLanguage()
  const head = at === 'head'
  return (
    // The strip clears a phone's home bar.
    <nav className={head ? 'max-md:hidden' : 'fixed inset-x-0 bottom-0 z-40 border-t bg-background px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:hidden'}>
      <ToggleGroup.Root
        type="single"
        value={screen}
        onValueChange={(next) => next && setAddress({ view: next === 'places' ? 'places' : null, place: null })}
        aria-label={s.navLabel}
        className={`relative grid grid-cols-2 rounded-lg bg-plate ${head ? 'h-11 w-56' : 'h-[50px]'}`}
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-[3px] left-[3px] w-[calc(50%-6px)] rounded-[3px] bg-white transition-transform duration-300 ease-out motion-reduce:transition-none dark:bg-foreground ${screen === 'places' ? 'translate-x-[calc(100%+6px)]' : ''}`}
        />
        <ToggleGroup.Item
          value="trains"
          // Pressing Trains while already on it goes back to the reader's own station, the way a tab bar in an app does.
          onClick={() => screen === 'trains' && setAddress({ view: 'home', station: null }, { push: true })}
          className={ITEM}
        >
          <TrainSign />
          {s.navTrains}
        </ToggleGroup.Item>
        <ToggleGroup.Item value="places" className={ITEM}>
          <PlaceSign />
          {s.navPlaces}
        </ToggleGroup.Item>
      </ToggleGroup.Root>
    </nav>
  )
}
