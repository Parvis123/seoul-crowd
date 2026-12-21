import type { Screen } from '@/components/screen-switch'
import { useLanguage } from '@/lib/i18n'
import { shopsFor } from '@/lib/shops'

/** The shops this device can use: one on a phone, both at a desk. Their names are the same in every language. */
const STORES = shopsFor(navigator.userAgent)

/**
 * The foot of every page: where that screen's own numbers come from, and where the phone app will be.
 * The app is in neither shop yet, so the keys lead nowhere and say so.
 */
export function About({ screen }: { screen: Screen }) {
  const { s } = useLanguage()
  return (
    <footer className="mt-7 flex flex-col gap-4 border-t pt-4 text-[13px] leading-[19px] text-muted-foreground">
      <p className="max-w-2xl break-keep">{screen === 'trains' ? s.aboutTrains : s.aboutPlaces}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="font-semibold text-foreground">{s.getApp}</p>
        <ul className="flex gap-2">
          {STORES.map((store) => (
            <li key={store} className="flex h-11 flex-col justify-center rounded-lg border border-dashed px-3.5 leading-4">
              <span className="font-semibold text-foreground">{store}</span>
              <span className="text-xs">{s.storeSoon}</span>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
