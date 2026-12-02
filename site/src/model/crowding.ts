import type { Line } from '@/model/line'
import type { Station } from '@/model/station'

// How full the trains are, from Seoul Metro: the average crowding of the trains
// passing each station in each half hour, by direction, for three kinds of day.
// 34 means every seat is taken. 100 is what a car is built to carry.

export type RawCrowdingFile = {
  file: string
  as_of: string // "YYYY-MM-DD"
  slots: string[] // the start of each half hour, "HH:MM"
  /** day, line number, station number, station name, direction, one figure per slot */
  rows: [string, number, string, string, string, (number | null)[]][]
}

/** Every seat taken. Below this, you can sit. */
const SEATS_FULL = 34

const DAY_KINDS = ['weekday', 'saturday', 'sunday'] as const
export type DayKind = (typeof DAY_KINDS)[number]

/**
 * Which way a train is going. `on` is the direction of rising stop numbers:
 * "down" on most lines, the inner loop on Line 2. `back` is the other way.
 */
export type Heading = 'on' | 'back'
const HEADINGS: Record<string, Heading> = { 하선: 'on', 내선: 'on', 상선: 'back', 외선: 'back' }

/**
 * How a train feels at a given percentage, as four steps:
 * 0 you get a seat, 1 standing with room, 2 crowded, 3 a hell train.
 */
export type Band = 0 | 1 | 2 | 3
export const bandOf = (percent: number): Band => (percent < SEATS_FULL ? 0 : percent < 80 ? 1 : percent < 120 ? 2 : 3)

/** What to expect of the trains one way from a station around a given half hour. */
export type Outlook = {
  line: Line
  heading: Heading
  /** How full the trains are in this half hour, or null when none run. */
  now: number | null
  band: Band | null
  /** When it next drops to "standing with room" or better, if it is worse than that now. */
  easesAt: string | null
  /** The fullest half hour of the day and how full it gets. */
  worstAt: string
  worst: number
  values: readonly (number | null)[]
}

export class TrainCrowding {
  /** The start of each half hour the figures cover, "HH:MM", first train to last. */
  readonly slots: readonly string[]
  /** Every station the figures cover, busiest gates first. */
  readonly stations: readonly Station[]
  private readonly figures = new Map<string, readonly (number | null)[]>()
  private readonly covered = new Set<Station>()

  /** `stationAt` says which station a line's stop is, by the name in the file. Rows for stops it does not know are left out. */
  constructor(file: RawCrowdingFile, lineOf: (n: number) => Line | null, stationAt: (line: Line, name: string) => Station | null) {
    this.slots = file.slots
    for (const [day, lineNumber, , name, direction, values] of file.rows) {
      const line = lineOf(lineNumber)
      const station = line && stationAt(line, name)
      const heading = HEADINGS[direction]
      if (!line || !station || !heading || !DAY_KINDS.includes(day as DayKind)) continue
      const key = TrainCrowding.key(day as DayKind, line, station, heading)
      if (this.figures.has(key)) continue
      this.figures.set(key, values)
      this.covered.add(station)
    }
    this.stations = [...this.covered].sort((a, b) => b.ridership.total() - a.ridership.total())
  }

  private static key(day: DayKind, line: Line, station: Station, heading: Heading) {
    return `${day}|${line.id}|${station.key}|${heading}`
  }

  /** The kind of day it is in Seoul right now. */
  static today(now = new Date()): DayKind {
    const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', weekday: 'short' }).format(now)
    return day === 'Sat' ? 'saturday' : day === 'Sun' ? 'sunday' : 'weekday'
  }

  /** The half hour a moment in Seoul falls in, as an index into `slots`, or null outside service hours. */
  slotAt(now = new Date()): number | null {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now)
    const hour = Number(parts.find((part) => part.type === 'hour')?.value) % 24
    const minute = Number(parts.find((part) => part.type === 'minute')?.value)
    const index = this.slots.indexOf(`${String(hour).padStart(2, '0')}:${minute < 30 ? '00' : '30'}`)
    return index >= 0 ? index : null
  }

  /** True when the figures cover this station. They cover Lines 1 to 8 only. */
  covers(station: Station): boolean {
    return this.covered.has(station)
  }

  /** The half-hourly figures for trains leaving a station one way on one kind of day. */
  through(line: Line, station: Station, heading: Heading, day: DayKind): readonly (number | null)[] | null {
    return this.figures.get(TrainCrowding.key(day, line, station, heading)) ?? null
  }

  /** What to expect each way on each line at a station, for one kind of day and half hour. */
  outlooks(station: Station, day: DayKind, slot: number | null): Outlook[] {
    return station.lines.flatMap((line) =>
      (['back', 'on'] as const).flatMap((heading): Outlook[] => {
        const values = this.through(line, station, heading, day)
        if (!values) return []
        const now = slot === null ? null : (values[slot] ?? null)
        let worst = 0
        values.forEach((value, index) => {
          if ((value ?? -1) > (values[worst] ?? -1)) worst = index
        })
        const eases = now !== null && bandOf(now) >= 2 && slot !== null ? values.findIndex((value, index) => index > slot && value !== null && bandOf(value) < 2) : -1
        return [{ line, heading, now, band: now === null ? null : bandOf(now), easesAt: eases >= 0 ? this.slots[eases] : null, worstAt: this.slots[worst], worst: values[worst] ?? 0, values }]
      }),
    )
  }
}
