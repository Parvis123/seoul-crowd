import type { Lang } from '@/lib/i18n'
import { SHORT_NAMES } from '@/model/place-names'
import { type Query, fold, initials, matchScore, readQuery } from '@/model/text'

// ---------- the file the collector saves ----------

type RawReading = {
  time: string // Seoul local time, "YYYY-MM-DD HH:MM"
  level: string
  min: number
  max: number
}

/** What the city adds about the moment of a reading. Older files, and some places, lack it. */
type RawNow = {
  /** The city's forecast for the coming hours. */
  forecast?: RawReading[]
}

type RawPlace = {
  name: string // the city's official Korean name
  label: string // English name
  code: string
  readings: number
  first_reading: string
  latest: (RawReading & RawNow) | null
  /** The usual number of people at this hour on earlier days of the same kind, and how many days that rests on. */
  usual?: { people: number; days: number } | null
  grid: (number | null)[][] // [weekday, Monday first][hour] = average people
  /** [weekday][hour] = the crowd level the city most often gives then, as a place in the file's `level_names`. Older files lack it. */
  levels?: (number | null)[][]
}

export type RawPlaceFile = {
  generated_at: string
  /** The city's words for its crowd levels, in the order the `levels` grids count them. */
  level_names?: string[]
  places: RawPlace[]
}

// ---------- the city's crowd level ----------

/**
 * One of the city's four crowd levels. `korean` is the city's own word for it.
 *
 * The city sets a level by comparing a place with itself: where today's count
 * falls between that place's usual low and usual peak over the last four
 * weeks, taken down a step or two where there is plenty of room per person
 * (Seoul's real-time city data manual, chapter 3). Crowded is past the usual
 * peak. So a level says how busy a place is for itself, and nothing about how
 * many people are there.
 */
export class CrowdLevel {
  /** 0 relaxed to 3 crowded. */
  readonly rank: 0 | 1 | 2 | 3
  readonly korean: string

  private constructor(rank: 0 | 1 | 2 | 3, korean: string) {
    this.rank = rank
    this.korean = korean
  }

  /** Quietest to busiest. */
  static readonly all: readonly CrowdLevel[] = [
    new CrowdLevel(0, '여유'),
    new CrowdLevel(1, '보통'),
    new CrowdLevel(2, '약간 붐빔'),
    new CrowdLevel(3, '붐빔'),
  ]

  static readonly crowded = CrowdLevel.all[3]

  static from(korean: string): CrowdLevel {
    return CrowdLevel.all.find((level) => level.korean === korean) ?? CrowdLevel.all[0]
  }
}

// ---------- one hour of the forecast ----------

/** What the city expects at a place at one coming hour. */
export class ForecastHour {
  /** Seoul time, "YYYY-MM-DD HH:MM". */
  readonly time: string
  readonly level: CrowdLevel
  readonly range: { min: number; max: number }

  constructor(raw: RawReading) {
    this.time = raw.time
    this.level = CrowdLevel.from(raw.level)
    this.range = { min: raw.min, max: raw.max }
  }

  get people(): number {
    return (this.range.min + this.range.max) / 2
  }

  /** The hour of the day, 0 to 23. */
  get hour(): number {
    return Number(this.time.slice(11, 13))
  }
}

// ---------- a place ----------

/** Where "much quieter", "quieter", "about usual", "a little busier", "busier" and "much busier" meet. */
const USUAL_STEPS = [-0.3, -0.1, 0.1, 0.3, 0.6]

/** The city's English names, with their spacing and capitals put right. */
const tidy = (label: string) =>
  label
    .replace(/(\S)\(/g, '$1 (')
    .replace('SeokchonhosuLake', 'Seokchon Lake')
    .replace('HongDae', 'Hongdae')
    .replace('Toruist', 'Tourist')
    .replace(/ Station$/, ' station')
    .replace('Time square', 'Times Square')
    .replace(/ (island|street)$/, (_, word: string) => ` ${word[0].toUpperCase()}${word.slice(1)}`)

/** One of the city's 121 places, with its latest reading and the history collected so far. */
export class Place {
  readonly code: string
  readonly level: CrowdLevel
  /** The city's estimate of how many people are there. */
  readonly range: { min: number; max: number }
  /** When the latest reading was taken, Seoul time, "YYYY-MM-DD HH:MM". */
  readonly time: string
  /** Average people for each [weekday, Monday first][hour], or null where nothing is recorded yet. */
  readonly grid: readonly (readonly (number | null)[])[]
  /** The city's forecast for the next hours, soonest first. Empty when it gave none. */
  readonly forecast: readonly ForecastHour[]
  /** The usual number of people at this hour, and how many earlier days that average rests on. */
  readonly usual: { people: number; days: number } | null
  /** An average over fewer earlier days than this says too little to call anything unusual. */
  static readonly USUAL_NEEDS_DAYS = 3
  /**
   * The crowd level the city most often gives for each [weekday, Monday first][hour], or null where
   * nothing is recorded yet. Null altogether when the file is an older one without them.
   */
  readonly usualLevels: readonly (readonly (CrowdLevel | null)[])[] | null
  /** The fewest and the most people recorded in any hour of the week. */
  private readonly weekRange: { quietest: number; busiest: number }
  private readonly names: Record<Lang, string>
  private readonly fullNames: Record<Lang, string>
  private readonly terms: string[]
  private readonly koreanInitials: string

  constructor(raw: RawPlace & { latest: RawReading & RawNow }, levelNames: readonly string[] = []) {
    this.code = raw.code
    this.fullNames = { ko: raw.name, en: tidy(raw.label) }
    this.names = { ...this.fullNames, ...SHORT_NAMES[raw.name] }
    this.level = CrowdLevel.from(raw.latest.level)
    this.range = { min: raw.latest.min, max: raw.latest.max }
    this.time = raw.latest.time
    this.grid = raw.grid
    const recorded = raw.grid.flat().filter((value): value is number => value !== null)
    this.weekRange = { quietest: Math.min(...recorded), busiest: Math.max(...recorded) }
    this.usualLevels = raw.levels?.map((row) => row.map((index) => (index === null || levelNames[index] === undefined ? null : CrowdLevel.from(levelNames[index])))) ?? null
    this.forecast = (raw.latest.forecast ?? []).map((hour) => new ForecastHour(hour))
    this.usual = raw.usual ?? null
    // A place is found by its full name or its short one, in either language.
    this.terms = [...new Set([raw.name, raw.label, this.names.ko, this.names.en].map(fold))]
    this.koreanInitials = initials(raw.name)
  }

  /**
   * The forecast in one fact: the highest level the city expects in the coming
   * hours, and the first stretch of hours that holds it. `from` is the hour of
   * the day the stretch starts and `to` the hour it ends, so two hours from
   * noon is 12 to 14. `throughout` when every hour ahead is at that level.
   * Null when the city gave no forecast.
   */
  get forecastPeak(): { level: CrowdLevel; from: number; to: number; throughout: boolean } | null {
    const hours = this.forecast
    if (!hours.length) return null
    const top = Math.max(...hours.map((hour) => hour.level.rank))
    const first = hours.findIndex((hour) => hour.level.rank === top)
    let last = first
    while (hours[last + 1]?.level.rank === top) last += 1
    return { level: hours[first].level, from: hours[first].hour, to: (hours[last].hour + 1) % 24, throughout: first === 0 && last === hours.length - 1 }
  }

  /** The name for a list or a headline: a short one where the city's own runs long. */
  name(lang: Lang): string {
    return this.names[lang]
  }

  /** The city's own name in full, for the place's panel. */
  fullName(lang: Lang): string {
    return this.fullNames[lang]
  }

  /** The full name in the other language, for the small line in the panel. */
  otherName(lang: Lang): { text: string; lang: Lang } {
    const other: Lang = lang === 'ko' ? 'en' : 'ko'
    return { text: this.fullNames[other], lang: other }
  }

  /** The middle of the city's estimated range. */
  get people(): number {
    return (this.range.min + this.range.max) / 2
  }

  /**
   * How far the place is from its usual for this hour: 0.25 is a quarter busier,
   * -0.5 is half as busy. Null until enough earlier days have been recorded.
   */
  get versusUsual(): number | null {
    if (!this.usual || this.usual.days < Place.USUAL_NEEDS_DAYS || this.usual.people <= 0) return null
    return (this.people - this.usual.people) / this.usual.people
  }

  /**
   * How the place compares with its usual for this hour, as six steps from
   * 0 (much quieter) through 2 (about usual) to 5 (much busier). Null until
   * enough earlier days have been recorded.
   */
  get usualStep(): number | null {
    const versus = this.versusUsual
    return versus === null ? null : USUAL_STEPS.filter((edge) => versus >= edge).length
  }

  /** The time of the latest reading, "HH:MM". */
  get clock(): string {
    return this.time.slice(11)
  }

  /** The latest reading as minutes, for comparing readings. */
  get minutes(): number {
    const [y, mo, d, h, mi] = this.time.split(/[- :]/).map(Number)
    return Date.UTC(y, mo - 1, d, h, mi) / 60000
  }

  /** When the latest reading was taken, as a moment in time. The file gives Seoul local time, which is nine hours ahead of UTC. */
  get readAt(): Date {
    return new Date((this.minutes - 9 * 60) * 60_000)
  }

  /** The busiest hour of the week so far, or null with nothing recorded. */
  get busiestHour(): { day: number; hour: number } | null {
    let best: { day: number; hour: number } | null = null
    let most = -1
    for (const [day, row] of this.grid.entries()) {
      for (const [hour, people] of row.entries()) {
        if (people !== null && people > most) {
          most = people
          best = { day, hour }
        }
      }
    }
    return best
  }

  /**
   * Where a number of people sits between this place's quietest and busiest
   * hour of the week: 0 at the quietest, 1 at the busiest. A place's week is
   * measured against itself, because a quiet hour in Gangnam holds more people
   * than a busy one in a park.
   */
  weekShare(people: number): number {
    const { quietest, busiest } = this.weekRange
    return busiest > quietest ? Math.min(1, Math.max(0, (people - quietest) / (busiest - quietest))) : 1
  }

  /** How well a search fits this place. See `matchScore`. */
  match(query: Query): number | null {
    return matchScore(query, this.terms, this.koreanInitials)
  }

  /**
   * Most crowded first: the city's own crowd level, with the estimated number
   * of people as the tie-breaker. A level measures a place against itself, so
   * a small market can come before a big district that holds ten times the people.
   */
  static byCrowding(a: Place, b: Place): number {
    return b.level.rank - a.level.rank || b.people - a.people
  }
}

// ---------- every place ----------

/** The places that have a recent reading, built from the collector's file. */
export class PlaceDirectory {
  readonly places: readonly Place[]
  private readonly byCode: Map<string, Place>

  private constructor(places: readonly Place[]) {
    this.places = places
    this.byCode = new Map(places.map((place) => [place.code, place]))
  }

  static fromFile(file: RawPlaceFile): PlaceDirectory {
    const all = file.places
      .filter((raw): raw is RawPlace & { latest: RawReading } => raw.latest !== null)
      .map((raw) => new Place(raw, file.level_names))
    // A place the collector could not reach keeps an old reading. Leave those out.
    const newest = Math.max(...all.map((place) => place.minutes))
    return new PlaceDirectory(all.filter((place) => newest - place.minutes <= 90))
  }

  get(code: string): Place | undefined {
    return this.byCode.get(code)
  }

  /**
   * The places that are more than relaxed, most crowded first, up to `limit`
   * of them. Fewer when few are, and none late at night when nowhere is.
   */
  mostCrowded(limit: number): Place[] {
    return this.places
      .filter((place) => place.level.rank > 0)
      .sort(Place.byCrowding)
      .slice(0, limit)
  }

  /** The `limit` places holding the most people, whatever their crowd level. */
  mostPeople(limit: number): Place[] {
    return [...this.places].sort((a, b) => b.people - a.people).slice(0, limit)
  }

  /** The places at one crowd level, most people first. */
  at(level: CrowdLevel): Place[] {
    return this.places.filter((place) => place.level === level).sort((a, b) => b.people - a.people)
  }

  /**
   * The places whose name fits what was typed, in either language, forgiving
   * spaces and hyphens and reading Korean first consonants ("ㅎㄷ"). Everything, with nothing typed.
   */
  search(typed: string): Place[] {
    const query = readQuery(typed)
    return query ? this.places.filter((place) => place.match(query) !== null) : [...this.places]
  }

  /** When the newest reading was taken, as a moment in time. */
  get readAt(): Date | null {
    return this.places.length ? this.places.reduce((a, b) => (b.minutes > a.minutes ? b : a)).readAt : null
  }

  /** How many places are at each crowd level, relaxed first. */
  levelCounts(): { level: CrowdLevel; count: number }[] {
    return CrowdLevel.all.map((level) => ({ level, count: this.places.filter((place) => place.level === level).length }))
  }

  /** The time of the newest reading, "HH:MM". */
  get newestClock(): string | null {
    return this.places.length ? this.places.reduce((a, b) => (b.time > a.time ? b : a)).clock : null
  }
}
