import { LocateFixed, Search } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { useCrowding } from '@/api/queries'
import { HEADLINE } from '@/components/headline'
import { LEVEL_DOT } from '@/components/level-colors'
import { LineBadge } from '@/components/line-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useNow } from '@/hooks/use-now'
import { useLanguage } from '@/lib/i18n'
import { type Outlook, TrainCrowding, bandOf } from '@/model/crowding'
import { kilometresBetween } from '@/model/geo'
import type { Network } from '@/model/network'
import type { Station, StationDirectory } from '@/model/station'

/** The trains one way from the station: how full they are now, when that changes, and the whole day in small. */
function DirectionCard({ outlook, station, directory, slot, slots }: { outlook: Outlook; station: Station; directory: StationDirectory; slot: number | null; slots: readonly string[] }) {
  const { lang, s } = useLanguage()
  const ends = directory.ends(outlook.line, station)
  const toward = ends
    ? s.routeToward(directory.stopName(outlook.line, outlook.heading === 'on' ? ends.on : ends.back, lang))
    : outlook.heading === 'on'
      ? s.routeInner
      : s.routeOuter
  const top = Math.max(1, outlook.worst)

  return (
    <article className="rounded-xl border bg-card p-5">
      <p className="flex items-center gap-2 text-sm">
        <LineBadge line={outlook.line} />
        <span className="font-medium">{toward}</span>
      </p>
      <p className="mt-4 flex items-center gap-2.5">
        {outlook.band !== null && <span className={`size-3 rounded-full ${LEVEL_DOT[outlook.band]}`} aria-hidden="true" />}
        <span className="font-display text-3xl en:text-4xl">{outlook.band === null ? s.trainNone : s.verdicts[outlook.band]}</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">
        {outlook.easesAt ? s.easesAt(outlook.easesAt) : s.worstAt(outlook.worstAt)}
      </p>

      {/* The day in half hours. Colour is how the train feels, and the half hour it is now stands at full strength. */}
      <div role="img" aria-label={s.trainChart(toward)} className="mt-5 flex h-16 items-end gap-px">
        {outlook.values.map((value, index) => (
          <span
            key={index}
            title={value === null ? undefined : s.trainsBar(slots[index], Math.round(value))}
            className={`flex-1 rounded-t-[2px] ${value === null ? 'bg-transparent' : LEVEL_DOT[bandOf(value)]} ${index === slot ? '' : 'opacity-35'}`}
            style={{ height: `${Math.max(4, ((value ?? 0) / top) * 100)}%` }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground tabular-nums" aria-hidden="true">
        <span>{slots[0]}</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>{slots[slots.length - 1]}</span>
      </div>
    </article>
  )
}

/**
 * The first screen: is it hell-train time at your station? Pick a station once
 * and the site opens on it from then on.
 */
export function TrainScreen({ network, station, onChoose }: { network: Network; station: Station | null; onChoose: (station: Station) => void }) {
  const { lang, s } = useLanguage()
  const crowding = useCrowding()
  const now = useNow()
  const [text, setText] = useState('')
  const directory = network.stations

  if (!crowding || !directory) {
    return (
      <div role="status" aria-label={s.loading} className="mt-10 sm:mt-14">
        <Skeleton className="h-9 w-full max-w-md" />
        <Skeleton className="mt-8 h-12 w-[min(30rem,90%)] lg:h-14" />
        <Skeleton className="mt-4 h-4 w-[min(26rem,80%)]" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-52 rounded-xl" />
          <Skeleton className="h-52 rounded-xl" />
        </div>
      </div>
    )
  }

  const covered = crowding.stations
  const matches = text.trim() ? network.search(text, 12).stations.filter((each) => covered.includes(each)).slice(0, 6) : []
  const choose = (next: Station) => {
    setText('')
    onChoose(next)
  }
  const nearest = () => {
    if (!('geolocation' in navigator)) return void toast.error(s.nearFailed)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const here = { lat: coords.latitude, lng: coords.longitude }
        const [closest] = covered
          .flatMap((each) => (each.location ? [{ each, km: kilometresBetween(here, each.location) }] : []))
          .sort((a, b) => a.km - b.km)
        if (closest && closest.km < 15) choose(closest.each)
        else toast.info(s.nearFar)
      },
      (error) => toast.error(error.code === error.PERMISSION_DENIED ? s.nearDenied : s.nearFailed),
      { timeout: 10_000, maximumAge: 60_000 },
    )
  }

  // The same search on both pages. On the first it takes the focus; once a station is chosen the location button tucks inside it.
  const picker = (hero: boolean) => (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3">
      <form
        className="relative w-full"
        onSubmit={(event) => {
          event.preventDefault()
          if (matches[0]) choose(matches[0])
        }}
      >
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={s.pickSearch}
          aria-label={s.pickSearch}
          autoFocus={hero}
          autoComplete="off"
          enterKeyHint="search"
          className={`h-14 rounded-xl pl-12 text-lg md:text-lg ${hero ? '' : 'pr-14'}`}
        />
        {!hero && (
          <Button type="button" variant="ghost" size="icon" onClick={nearest} aria-label={s.pickNearest} title={s.pickNearest} className="absolute top-1/2 right-2 -translate-y-1/2">
            <LocateFixed />
          </Button>
        )}
        {matches.length > 0 && (
          <ul className="absolute inset-x-0 top-full z-10 mt-1 rounded-lg border bg-popover p-1 text-left shadow-md">
            {matches.map((each) => (
              <li key={each.key}>
                <button
                  type="button"
                  onClick={() => choose(each)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                >
                  <span className="truncate">{each.name(lang)}</span>
                  <span className="flex shrink-0 gap-1">
                    {each.lines.map((line) => (
                      <LineBadge key={line.id} line={line} />
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>
      {hero && (
        <Button variant="ghost" onClick={nearest}>
          <LocateFixed />
          {s.pickNearest}
        </Button>
      )}
    </div>
  )

  const known = station && covered.includes(station) ? station : null
  if (!known) {
    return (
      <section className="mx-auto flex min-h-[62svh] max-w-xl flex-col items-center justify-center py-10 text-center">
        <h1 className={HEADLINE}>{s.pickTitle}</h1>
        <p className="mt-4 mb-8 text-muted-foreground">{s.pickHint}</p>
        <div className="w-full">{picker(true)}</div>
        <p className="mt-10 text-sm text-muted-foreground">{s.pickBusy}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {covered.slice(0, 8).map((each) => (
            <Button key={each.key} variant="secondary" size="sm" onClick={() => choose(each)}>
              {each.name(lang)}
            </Button>
          ))}
        </div>
      </section>
    )
  }

  const moment = new Date(now)
  const day = TrainCrowding.today(moment)
  const slot = crowding.slotAt(moment)
  const outlooks = crowding.outlooks(known, day, slot)
  // The headline goes by the worse direction: that is the one worth knowing about.
  const worstBand = outlooks.reduce<number | null>((worst, each) => (each.band !== null && (worst === null || each.band > worst) ? each.band : worst), null)
  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).format(moment)

  return (
    <section className="mt-8 sm:mt-10">
      {picker(false)}
      <h1 className={`mx-auto mt-10 text-center ${HEADLINE}`}>{s.verdictHeadline(worstBand, known.name(lang))}</h1>
      <p className="mt-4 text-center text-pretty break-keep text-muted-foreground">{s.usualNote(clock, s.dayKinds[day])}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {outlooks.map((outlook) => (
          <DirectionCard key={`${outlook.line.id}-${outlook.heading}`} outlook={outlook} station={known} directory={directory} slot={slot} slots={crowding.slots} />
        ))}
      </div>
    </section>
  )
}
