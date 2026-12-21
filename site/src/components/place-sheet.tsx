import { X } from 'lucide-react'
import type { RefObject } from 'react'

import { type Column, Columns } from '@/components/columns'
import { PLACES_HEADLINE, PLATE_TITLE } from '@/components/headline-style'
import { LEVEL_DOT } from '@/components/level-colors'
import { PanelActions } from '@/components/panel-actions'
import { ReadingStamp } from '@/components/reading-stamp'
import { WeekGrid } from '@/components/week-grid'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { useNow } from '@/hooks/use-now'
import { formatPeople, useLanguage } from '@/lib/i18n'
import { isStale } from '@shared/reading-age'
import type { Place } from '@shared/model/place'

/**
 * One place in a side panel, made as a sign. A white strip under a band in
 * the place's level colour says where this is and how it is now. The dark
 * sign under it gives the readings: what the city expects next, and the
 * place's usual week. The strip also says when the reading was taken, since a
 * shared link opens straight on the panel, over the page's own line for that.
 * `returnTo` is what opened the panel; closing it puts
 * the focus back there, so a keyboard keeps its place in a long list.
 */
export function PlaceSheet({ place, onClose, returnTo }: { place: Place | null; onClose: () => void; returnTo?: RefObject<HTMLElement | null> }) {
  const { lang, s } = useLanguage()
  const now = useNow()
  // A reading over an hour old is spoken of in the past tense.
  const stale = isStale(place?.readAt ?? null, now)
  const forecast: Column[] = (place?.forecast ?? []).map((hour, index) => ({
    id: hour.time,
    value: hour.people,
    axis: index % 3 === 0 ? s.hour(hour.hour) : '',
    text: s.forecastColumn(s.hour(hour.hour), s.levels[hour.level.korean], formatPeople(lang, hour.people)),
    tone: LEVEL_DOT[hour.level.rank],
  }))
  const peak = place?.forecastPeak ?? null

  return (
    <Sheet open={place !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        showCloseButton={false}
        // The sign's dark runs to the foot of the panel, however short its readings.
        className="gap-0 bg-plate outline-none motion-reduce:animate-none motion-reduce:transition-none data-[side=right]:w-full max-sm:data-[side=right]:border-l-0 data-[side=right]:sm:max-w-xl"
        // Opening the panel puts the focus on the panel, not on its first button, which would light up as if pressed.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          ;(event.currentTarget as HTMLElement | null)?.focus()
        }}
        // The panel has no trigger of its own, so left alone the focus would fall to the top of the page.
        onCloseAutoFocus={(event) => {
          const opener = returnTo?.current
          if (!opener?.isConnected) return
          event.preventDefault()
          opener.focus()
        }}
      >
        {place && (
          <>
            {/* The name and the way out stay put while the rest scrolls. The space under the name is the strip's, so scrolled text stops short of it. */}
            <div className="bg-card pb-2">
              <div className={`h-3 ${LEVEL_DOT[place.level.rank]}`} aria-hidden="true" />
              <div className="flex items-start justify-between gap-2 pt-2 pr-1.5 pl-4">
                <div className="flex min-w-0 flex-col gap-1.5 pt-3">
                  <SheetTitle className="text-[30px] leading-none font-black tracking-[-0.015em] text-balance break-keep en:font-bold ko:tracking-normal">
                    {place.name(lang)}
                  </SheetTitle>
                  <SheetDescription lang={lang === 'ko' ? 'en' : 'ko'} className="text-[13px] leading-none font-medium">
                    {place.name(lang === 'ko' ? 'en' : 'ko')}
                  </SheetDescription>
                </div>
                <div className="flex shrink-0">
                  <PanelActions />
                  <SheetClose asChild>
                    <Button variant="ghost" size="icon" aria-label={s.close} className="size-11">
                      <X className="size-5" />
                    </Button>
                  </SheetClose>
                </div>
              </div>
            </div>
            <ScrollArea className="min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:!block">
              <div className="bg-card px-4 pt-3.5 pb-5">
                <p className={PLACES_HEADLINE}>{(stale ? s.panelHeadlineStale : s.appPanelHeadline)[place.level.rank]}</p>
                <div className="mt-2.5 text-[15px] leading-[22px] text-muted-foreground">
                  <p className="tabular-nums">{s.aboutPeople(formatPeople(lang, place.people))}</p>
                  {/* Only once enough earlier days are on record to know what is usual. */}
                  {place.usualStep !== null && <p>{s.usualWords[place.usualStep]}</p>}
                  <ReadingStamp readAt={place.readAt} clock={place.clock} />
                </div>
              </div>
              {/* In the dark theme the strip is nearly the sign's own colour, so a rule parts them. */}
              <div className="on-plate bg-plate px-4 dark:border-t">
                {forecast.length > 0 && (
                  <section className="flex flex-col gap-3 border-b pt-[18px] pb-4">
                    <div className="flex flex-col gap-1.5">
                      <h3 className={PLATE_TITLE}>{s.forecastTitle}</h3>
                      {/* The forecast in words, as a train plate says what comes next. On a phone the bars' own words need a pointer. */}
                      {peak && (
                        <p className="text-[15px] leading-5 break-keep text-muted-foreground tabular-nums">
                          {peak.throughout ? s.forecastThroughout(peak.level.rank) : s.forecastSpan(peak.level.rank, s.hour(peak.from), s.hour(peak.to))}
                        </p>
                      )}
                    </div>
                    <Columns items={forecast} label={s.forecastTitle} />
                    {/* A tall green bar can stand beside a short red one, so the two are told apart in words. */}
                    <p className="text-[13px] leading-[17px] break-keep text-muted-foreground">{s.forecastKey}</p>
                  </section>
                )}
                <section className="pt-[18px] pb-4">
                  <WeekGrid place={place} />
                </section>
              </div>
            </ScrollArea>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
