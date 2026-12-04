import type { Line } from '@/model/line'
import { seoulTime } from '@/model/seoul-time'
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

/**
 * Seoul Metro files one platform under a name of its own. At Seongsu the outer
 * loop is "성수E", and the row for plain 성수 that way is left as zeros.
 */
const FILED_AS: Record<string, string> = { 성수E: '성수' }

/**
 * The four stops on Line 2's branch from Seongsu to Sinseol-dong. The file
 * names the two ways along it the other way round from the rest of the line:
 * there 내선 is the way back to Seongsu, against the rising stop numbers.
 * (A last stop only has figures for the trains leaving it, which is how the
 * file shows which way each name runs.)
 */
const SEONGSU_BRANCH = new Set(['용답', '신답', '용두', '신설동'])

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

/**
 * What the rest of the day holds one way from a station. A crowded train either
 * `eases` at a time or `staysCrowded` until the last one; any other either
 * `crowds` at a time or `staysClear`.
 */
export type Ahead = { kind: 'eases' | 'crowds'; at: string } | { kind: 'staysCrowded' | 'staysClear' }

/** What to expect of the trains one way from a station around a given half hour. */
export type Outlook = {
  line: Line
  heading: Heading
  /** How full the trains are in this half hour, or null when none run. */
  now: number | null
  band: Band | null
  /** What comes next today, which is what someone deciding whether to wait wants to know. */
  ahead: Ahead
  /** How full the fullest half hour of the day gets, which sets the height of the day's chart. */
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

  /**
   * `stationAt` says which station a line's stop is, by the name in the file. Rows for stops it does not know are left out.
   *
   * So is a row of nothing but zeros. The file writes zeros where it has no
   * figures: for the way out of a line's last stop, where no train goes, and
   * for a platform it has filed under another row. Read as figures they would
   * say every train that way is empty all day.
   */
  constructor(file: RawCrowdingFile, lineOf: (n: number) => Line | null, stationAt: (line: Line, name: string) => Station | null) {
    this.slots = file.slots
    for (const [day, lineNumber, , name, direction, values] of file.rows) {
      const line = lineOf(lineNumber)
      const station = line && stationAt(line, FILED_AS[name] ?? name)
      const filed = HEADINGS[direction]
      if (!line || !station || !filed || !DAY_KINDS.includes(day as DayKind)) continue
      const reversed = lineNumber === 2 && SEONGSU_BRANCH.has(name)
      const heading: Heading = reversed ? (filed === 'on' ? 'back' : 'on') : filed
      if (values.every((value) => !value)) continue
      const key = TrainCrowding.key(day as DayKind, line, station, heading)
      // The first row for a platform is the one kept. A station where a branch leaves is filed again further down, for the branch.
      if (this.figures.has(key)) continue
      this.figures.set(key, values)
      this.covered.add(station)
    }
    this.stations = [...this.covered].sort((a, b) => b.ridership.total() - a.ridership.total())
  }

  private static key(day: DayKind, line: Line, station: Station, heading: Heading) {
    return `${day}|${line.id}|${station.key}|${heading}`
  }

  /** The kind of day a moment falls on in Seoul. With no moment, now. */
  static today(moment?: Date | number): DayKind {
    const { day } = seoulTime(moment)
    return day === 5 ? 'saturday' : day === 6 ? 'sunday' : 'weekday'
  }

  /** The half hour a moment in Seoul falls in, as an index into `slots`, or null outside service hours. */
  slotAt(moment?: Date | number): number | null {
    const { clock, minute } = seoulTime(moment)
    const index = this.slots.indexOf(`${clock.slice(0, 2)}:${minute < 30 ? '00' : '30'}`)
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
        const band = now === null ? null : bandOf(now)
        const worst = Math.max(0, ...values.map((value) => value ?? 0))
        // The first later half hour on the other side of "crowded". With no trains running yet, the whole day is still to come.
        const crowdedNow = band !== null && band >= 2
        const turn = values.findIndex((value, index) => (slot === null || index > slot) && value !== null && bandOf(value) >= 2 !== crowdedNow)
        const ahead: Ahead = turn >= 0 ? { kind: crowdedNow ? 'eases' : 'crowds', at: this.slots[turn] } : { kind: crowdedNow ? 'staysCrowded' : 'staysClear' }
        return [{ line, heading, now, band, ahead, worst, values }]
      }),
    )
  }
}
