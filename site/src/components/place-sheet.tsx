import { type Column, Columns } from '@/components/columns'
import { LevelBadge } from '@/components/level-badge'
import { LEVEL_DOT } from '@/components/level-colors'
import { PanelActions } from '@/components/panel-actions'
import { WeekGrid } from '@/components/week-grid'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { formatRange, useLanguage } from '@/lib/i18n'
import type { Place } from '@/model/place'

/** One place in a side panel: how busy it is now, what the city expects next, and its usual week. */
export function PlaceSheet({ place, onClose }: { place: Place | null; onClose: () => void }) {
  const { lang, s } = useLanguage()
  const forecast: Column[] = (place?.forecast ?? []).map((hour, index) => ({
    id: hour.time,
    value: hour.people,
    axis: index % 3 === 0 ? s.hour(hour.hour) : '',
    text: s.forecastColumn(s.hour(hour.hour), s.levels[hour.level.korean], formatRange(lang, hour.range)),
    tone: LEVEL_DOT[hour.level.rank],
  }))

  return (
    <Sheet open={place !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        className="gap-0 outline-none data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
        // Opening the panel puts the focus on the panel, not on its first button, which would light up as if pressed.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          ;(event.currentTarget as HTMLElement | null)?.focus()
        }}
      >
        {place && (
          <>
            <SheetHeader className="border-b">
              <SheetTitle className="pr-20 max-sm:pr-24 font-display text-2xl en:text-3xl">{place.fullName(lang)}</SheetTitle>
              <SheetDescription lang={place.otherName(lang).lang}>{place.otherName(lang).text}</SheetDescription>
              <PanelActions />
            </SheetHeader>
            <ScrollArea className="min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:!block">
              <div className="space-y-8 p-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <LevelBadge level={place.level} />
                  <span className="tabular-nums">{s.panelNow(formatRange(lang, place.range))}</span>
                  {place.usualStep !== null && <span className="text-muted-foreground">{s.usualWords[place.usualStep]}</span>}
                </div>

                {forecast.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="font-medium">{s.forecastTitle}</h3>
                    <Columns items={forecast} label={s.forecastTitle} />
                  </section>
                )}

                <section className="space-y-3">
                  <h3 className="font-medium">{s.weekTitle}</h3>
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
