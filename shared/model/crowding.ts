import type { Line } from './line'
import { seoulTime } from './seoul-time'
import type { Station } from './station'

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
 * Platforms the file lists apart from a station's own rows, by line number and
 * the stop number it gives them. `station` is the station it means, where the
 * name differs. `toward` marks trains that are not one of the station's two
 * main ways, by the stop they head for, and these get a card of their own.
 */
type Apart = { station?: string; toward?: string; loop?: true }
const FILED_APART: Record<string, Apart> = {
  // Seongsu's outer loop. The row for plain 성수 that way is left as zeros.
  '2 9001': { station: '성수' },
  // The branches that set out from Seongsu and from Sindorim.
  '2 9002': { toward: '신설동' },
  '2 9003': { toward: '까치산' },
  // Line 5 forks at Gangdong. The arm to Hanam Geomdansan is filed as the station's own row, and this is the other.
  '5 9005': { toward: '마천' },
  // Line 6 ends in a one-way loop, which trains set out round from this platform at Eungam.
  '6 9006': { station: '응암', toward: '역촌', loop: true },
}

/**
 * The four stops on Line 2's branch from Seongsu to Sinseol-dong. The file
 * names the two ways along it the other way round from the rest of the line:
 * there 내선 is the way back to Seongsu, against the rising stop numbers.
 * (A last stop only has figures for the trains leaving it, which is how the
 * file shows which way each name runs.) The platform at Seongsu that the
 * branch's trains leave from is named the same way round, so it is turned
 * with them: a train for Sinseol-dong goes `on` from Seongsu as from Yongdap.
 */
const SEONGSU_BRANCH = new Set(['용답', '신답', '용두', '신설동'])
const SEONGSU_BRANCH_PLATFORM = '9002'

/** Every seat taken. Below this, you can sit. */
const SEATS_FULL = 34

const DAY_KINDS = ['weekday', 'saturday', 'sunday'] as const
export type DayKind = (typeof DAY_KINDS)[number]

/**
 * The hour a day's trains have stopped by. The figures run from 05:30 to the
 * half hour that starts at 00:30, so the trains before one in the morning
 * belong to the day before.
 */
const SERVICE_ENDS = 1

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
  /**
   * Null for one of a station's two main ways. Otherwise the stop these trains
   * head for, as the station list names it: a branch that starts here, or the
   * other arm of a fork. `loop` is true when they go round a loop to get there.
   */
  toward: string | null
  loop: boolean
  /** How full the trains are in this half hour, or null when none run. */
  now: number | null
  band: Band | null
  /**
   * What comes next today, which is what someone deciding whether to wait wants to know.
   * Null once the last train has gone: there is nothing ahead to say.
   */
  ahead: Ahead | null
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
  /** Each station's ways out, in the order the file lists them. */
  private readonly ways = new Map<Station, { line: Line; heading: Heading; toward: string | null; loop: boolean }[]>()

  /**
   * `stationAt` says which station a line's stop is, by the name in the file. Rows for stops it does not know are left out.
   *
   * So is a row of nothing but zeros. The file writes zeros where it has no
   * figures: for the way out of a line's last stop, where no train goes, and
   * for a platform it has filed under another row. Read as figures they would
   * say every train that way is empty all day.
   *
   * A zero inside a row is a half hour with no train: before the first one,
   * after the last, which on a Saturday or Sunday is before the table ends.
   * It is kept as null, so that it is never read as a train with every seat free.
   */
  constructor(file: RawCrowdingFile, lineOf: (n: number) => Line | null, stationAt: (line: Line, name: string) => Station | null) {
    this.slots = file.slots
    for (const [day, lineNumber, code, name, direction, values] of file.rows) {
      const apart = FILED_APART[`${lineNumber} ${code}`]
      const line = lineOf(lineNumber)
      const station = line && stationAt(line, apart?.station ?? name)
      const filed = HEADINGS[direction]
      if (!line || !station || !filed || !DAY_KINDS.includes(day as DayKind)) continue
      const reversed = lineNumber === 2 && (SEONGSU_BRANCH.has(name) || code === SEONGSU_BRANCH_PLATFORM)
      const heading: Heading = reversed ? (filed === 'on' ? 'back' : 'on') : filed
      if (values.every((value) => !value)) continue
      const toward = apart?.toward ?? null
      const key = TrainCrowding.key(day as DayKind, line, station, heading, toward)
      if (this.figures.has(key)) continue
      this.figures.set(key, values.map((value) => value || null))
      const ways = this.ways.get(station) ?? []
      if (!ways.some((way) => way.line === line && way.heading === heading && way.toward === toward)) ways.push({ line, heading, toward, loop: apart?.loop ?? false })
      this.ways.set(station, ways)
    }
    this.stations = [...this.ways.keys()].sort((a, b) => b.ridership.total() - a.ridership.total())
  }

  private static key(day: DayKind, line: Line, station: Station, heading: Heading, toward: string | null) {
    return `${day}|${line.id}|${station.key}|${heading}|${toward ?? ''}`
  }

  /**
   * The kind of day a moment falls on in Seoul, as the trains count days: the
   * last trains run past midnight, so ten past twelve on a Saturday morning is
   * still Friday's service. With no moment, now.
   */
  static today(moment?: Date | number): DayKind {
    const { day, hour } = seoulTime(moment)
    const service = hour < SERVICE_ENDS ? (day + 6) % 7 : day
    return service === 5 ? 'saturday' : service === 6 ? 'sunday' : 'weekday'
  }

  /** The half hour a moment in Seoul falls in, as an index into `slots`, or null outside service hours. */
  slotAt(moment?: Date | number): number | null {
    const { clock, minute } = seoulTime(moment)
    const index = this.slots.indexOf(`${clock.slice(0, 2)}:${minute < 30 ? '00' : '30'}`)
    return index >= 0 ? index : null
  }

  /** True when the figures cover this station. They cover Lines 1 to 8 only. */
  covers(station: Station): boolean {
    return this.ways.has(station)
  }

  /**
   * The lines from 1 to 8 that stop at a station and have no figures there.
   * Seoul Metro's file leaves out the stretches another operator runs, such as
   * Line 1 south of Seoul station, so a station can have figures for one of
   * its lines and none for another.
   */
  uncovered(station: Station): Line[] {
    const ways = this.ways.get(station) ?? []
    return station.lines.filter((line) => line.digit !== null && Number(line.digit) <= 8 && !ways.some((way) => way.line === line))
  }

  /** The lines at a station that have figures there, in the station's own order. */
  covered(station: Station): Line[] {
    const ways = this.ways.get(station) ?? []
    return station.lines.filter((line) => ways.some((way) => way.line === line))
  }

  /**
   * The half-hourly figures for trains leaving a station one way on one kind of day.
   * `toward` picks out a platform that is not one of the station's two main ways.
   */
  through(line: Line, station: Station, heading: Heading, day: DayKind, toward: string | null = null): readonly (number | null)[] | null {
    return this.figures.get(TrainCrowding.key(day, line, station, heading, toward)) ?? null
  }

  /**
   * What to expect each way at a station, for one kind of day and half hour:
   * line by line in the station's own order, the two main ways first and
   * then any branch or fork.
   */
  outlooks(station: Station, day: DayKind, slot: number | null): Outlook[] {
    const place = (line: Line) => (station.lines.includes(line) ? station.lines.indexOf(line) : station.lines.length)
    const rank = (way: { line: Line; heading: Heading; toward: string | null }) => place(way.line) * 4 + (way.toward ? 2 : 0) + (way.heading === 'on' ? 1 : 0)
    return [...(this.ways.get(station) ?? [])]
      .sort((a, b) => rank(a) - rank(b))
      .flatMap(({ line, heading, toward, loop }): Outlook[] => {
        const values = this.through(line, station, heading, day, toward)
        if (!values) return []
        const now = slot === null ? null : (values[slot] ?? null)
        const band = now === null ? null : bandOf(now)
        const worst = Math.max(0, ...values.map((value) => value ?? 0))
        // The first later half hour on the other side of "crowded". With no trains running yet, the whole day is still to come.
        const crowdedNow = band !== null && band >= 2
        const later = (index: number) => slot === null || index > slot
        const turn = values.findIndex((value, index) => later(index) && value !== null && bandOf(value) >= 2 !== crowdedNow)
        // With no train now and none later, the day's last train has gone.
        const over = now === null && !values.some((value, index) => later(index) && value !== null)
        const ahead: Ahead | null = over ? null : turn >= 0 ? { kind: crowdedNow ? 'eases' : 'crowds', at: this.slots[turn] } : { kind: crowdedNow ? 'staysCrowded' : 'staysClear' }
        return [{ line, heading, toward, loop, now, band, ahead, worst, values }]
      })
  }
}
