import { type RawStop, type Route, buildRoutes } from '@/model/route'
import type { Lang } from '@/lib/i18n'
import { type LatLng, centreOf, kilometresBetween } from '@/model/geo'
import { Line, type LineId } from '@/model/line'
import { Ridership } from '@/model/ridership'
import { type Query, baseName, fold, initials, matchScore, readQuery } from '@/model/text'

// ---------- the file the collector saves ----------

type RawStation = {
  line: string // the railway name the card data uses, such as "경부선"
  station: string
  label: string | null // English name
  on: number[]
  off: number[]
}

/** The parts of the collector's file the site reads. The file holds more: monthly and weekday totals. */
export type RawStationFile = {
  stations: RawStation[]
  /** { station name: [[railway, lat, lng], ...] } */
  coordinates?: Record<string, [string, number, number][]>
  /** Every stop as [line, stop number, station name]. The numbers give the order along a line. */
  stops?: RawStop[]
}

// ---------- quirks of the city's data ----------

// One station that the data lists under two names.
const SAME_STATION: Record<string, string> = { 이수: '총신대입구' }

// Two different stations that share a name. The Gyeongui-Jungang ones are kept apart.
const SHARED_NAMES = new Set(['신촌', '양평'])

const DISPLAY: Record<string, Record<Lang, string>> = {
  총신대입구: { ko: '총신대입구(이수)', en: 'Chongshin Univ. (Isu)' },
  '신촌@gj': { ko: '신촌(경의중앙선)', en: 'Sinchon (Gyeongui-Jungang)' },
  '양평@gj': { ko: '양평(경의중앙선)', en: 'Yangpyeong (Gyeongui-Jungang)' },
}

// English names the station list gives with a character or a space missing.
const ENGLISH: Record<string, string> = {
  동대문역사문화공원: 'Dongdaemun History & Culture Park',
  경기광주: 'Gyeonggi Gwangju',
}

// The ends of three lines lie outside the ridership data, which is where the English names come from.
const LINE_ENDS_EN: Record<string, string> = { 진접: 'Jinjeop', 석남: 'Seongnam', 원시: 'Wonsi' }

// Stations the position list still has under an older name.
const OLD_NAMES: Record<string, string> = { 자양: '뚝섬유원지', 평택지제: '지제', 한국항공대: '화전' }

// What people call a station when it is not its name.
const NICKNAMES: Record<string, string[]> = {
  홍대입구: ['hongdae', '홍대'],
  건대입구: ['kondae', 'geondae', '건대'],
  동대문역사문화공원: ['ddp'],
  서울대입구: ['snu', '서울대'],
  고속터미널: ['gosok', '고터', '고속버스터미널'],
  삼성: ['coex', '코엑스'],
  잠실: ['lotte world', '롯데월드'],
  이대: ['ewha', '이화여대'],
  성신여대입구: ['성신여대'],
  총신대입구: ['isu', '이수'],
  김포공항: ['gimpo airport', 'gmp'],
  인천공항1터미널: ['incheon airport', 'icn'],
}

// ---------- a station ----------

/** One station. A station on several lines is still one station. */
export class Station {
  /** A stable id: the Korean name, with "@gj" for the two names shared by different stations. */
  readonly key: string
  /** The lines that stop here, in the order a subway map lists them. */
  readonly lines: readonly Line[]
  /** Everyone entering and leaving the station, through any line's gates. */
  readonly ridership: Ridership
  readonly location: LatLng | null
  private readonly names: Record<Lang, string>
  private readonly terms: string[]
  private readonly koreanInitials: string

  constructor(init: {
    key: string
    names: Record<Lang, string>
    /**
     * The taps at each line's own gates. The city files each tap under the line that owns the gate,
     * not the train the person rides, so a line with no gates of its own here is missing from this map.
     */
    gates: ReadonlyMap<LineId, Ridership>
    /** Lines the station list puts here that have no gates of their own. */
    otherLines?: readonly Line[]
    location: LatLng | null
  }) {
    this.key = init.key
    this.names = init.names
    this.location = init.location
    this.lines = Line.all.filter((line) => init.gates.has(line.id) || init.otherLines?.includes(line))
    this.ridership = Ridership.combine([...init.gates.values()])
    const plainKey = init.key.replace(/@.*/, '')
    this.terms = [init.names.ko, init.names.en, plainKey, ...(NICKNAMES[plainKey] ?? [])].map(fold)
    this.koreanInitials = initials(init.names.ko)
  }

  name(lang: Lang): string {
    return this.names[lang]
  }

  /** How well a search fits this station. See `matchScore`. */
  match(query: Query): number | null {
    return matchScore(query, this.terms, this.koreanInitials)
  }
}

// ---------- every station ----------

type Platform = LatLng & { line: Line | null }

/** Every station, built from the collector's file. */
export class StationDirectory {
  readonly stations: readonly Station[]
  /** Each line as a path through its stations, which is how a direction gets its name. Empty if the file has no stop order. */
  private readonly routes: readonly Route[]
  private readonly byKey: Map<string, Station>

  private constructor(stations: readonly Station[], file: RawStationFile) {
    const coordinates = file.coordinates ?? {}
    this.routes = buildRoutes(file.stops ?? [], (line, name) => {
      const key = SHARED_NAMES.has(name) && line.id === 'gj' ? `${name}@gj` : name
      const platforms = StationDirectory.platforms(key, SAME_STATION[name] ?? name, coordinates)
      // The line's own platform if the list has it, otherwise wherever the station is.
      return platforms.find((platform) => platform.line === line) ?? platforms[0] ?? null
    })
    this.stations = stations
    this.byKey = new Map(stations.map((station) => [station.key, station]))
  }

  /** The station that a stop on a line is, going by the name the station list gives it. Null if the site has no figures for it. */
  stationAt(line: Line, name: string): Station | null {
    const plain = SAME_STATION[baseName(name)] ?? baseName(name)
    const key = SHARED_NAMES.has(plain) && line.id === 'gj' ? `${plain}@gj` : plain
    return [key, key.replace(/역$/, ''), `${key}역`].map((each) => this.byKey.get(each)).find(Boolean) ?? null
  }

  /** A stop's name for display. Three line ends have no ridership figures, so their English names are kept here. */
  stopName(line: Line, name: string, lang: Lang): string {
    return this.stationAt(line, name)?.name(lang) ?? (lang === 'en' ? (LINE_ENDS_EN[name] ?? name) : name)
  }

  /**
   * The run of a line that a station sits on, and where along it. Where a
   * branch leaves, the station is the first stop of the branch and a stop
   * along the main run. The main run is the one to go by.
   */
  private runThrough(line: Line, station: Station) {
    const route = this.routes.find((each) => each.line === line)
    const index = (path: { name: string }[]) => path.findIndex((stop) => this.stationAt(line, stop.name)?.key === station.key)
    const through = route?.paths.filter((each) => index(each) >= 0) ?? []
    const path = through.find((each) => index(each) > 0 && index(each) < each.length - 1) ?? through[0]
    if (!route || !path) return null
    return { path, at: index(path), circle: route.circle && path === route.paths[0] }
  }

  /**
   * Where a line's trains are heading from a station, as station names: `back`
   * is the direction of falling stop numbers ("up" on Lines 1 to 8) and `on`
   * of rising ones ("down"). Null on a circle, or if the station is not on the line.
   */
  ends(line: Line, station: Station): { back: string; on: string } | null {
    const run = this.runThrough(line, station)
    if (!run || run.circle) return null
    return { back: run.path[0].name, on: run.path[run.path.length - 1].name }
  }

  /**
   * A station's place on a line, as its platform sign gives it: its stop
   * number, the stop before (`back`, the falling numbers) and the stop after
   * (`on`, the rising ones), as the station list names them. A side is null
   * where the line ends. Null if the station is not on the line.
   *
   * Line 6 passes Eungam twice, at the start of its loop and again on the way
   * out of it. The stop after is the one after the second pass, which is
   * where the trains for the rest of the line go.
   */
  neighbours(line: Line, station: Station): { code: string; back: string | null; on: string | null } | null {
    const run = this.runThrough(line, station)
    if (!run) return null
    const { path, at, circle } = run
    // A circle's path ends on its first stop again, so the stop before the first is the last but one.
    const stop = (index: number) => (circle ? path[(index + path.length - 1) % (path.length - 1)] : path[index])
    const again = circle ? at : path.findLastIndex((each) => each.code === path[at].code)
    return { code: path[at].code, back: stop(at - 1)?.name ?? null, on: stop(again + 1)?.name ?? null }
  }

  /**
   * The first stop on the way from a station to another stop on its line, as
   * the station list names it: where a branch or a fork's other arm sets out
   * to. Null if no run of the line joins the two.
   */
  stopToward(line: Line, station: Station, toward: string): string | null {
    const route = this.routes.find((each) => each.line === line)
    for (const path of route?.paths ?? []) {
      const from = path.findIndex((stop) => this.stationAt(line, stop.name)?.key === station.key)
      const to = path.findIndex((stop) => stop.name === toward)
      if (from >= 0 && to >= 0 && from !== to) return path[from + Math.sign(to - from)].name
    }
    return null
  }

  static fromFile(file: RawStationFile): StationDirectory {
    type Draft = { key: string; names: Record<Lang, string>; plain: string; rows: Map<LineId, Ridership[]> }
    const drafts = new Map<string, Draft>()

    for (const row of file.stations) {
      const figures = new Ridership(row.on, row.off)
      // A few rows are stray taps on a line that does not stop there.
      if (figures.total() < 10) continue
      const base = baseName(row.station)
      const line = Line.forRailway(row.line, base) ?? Line.get('other')
      const plain = SAME_STATION[base] ?? base
      const key = SHARED_NAMES.has(plain) && line.id === 'gj' ? `${plain}@gj` : plain

      let draft = drafts.get(key)
      if (!draft) {
        const names = DISPLAY[key] ?? { ko: plain, en: ENGLISH[plain] ?? (row.label ?? plain).replaceAll('`', '’') }
        draft = { key, names, plain, rows: new Map() }
        drafts.set(key, draft)
      }
      draft.rows.set(line.id, [...(draft.rows.get(line.id) ?? []), figures])
    }

    const stations = [...drafts.values()].map((draft) => {
      const gates = new Map([...draft.rows].map(([id, rows]) => [id, Ridership.combine(rows)]))
      const gateLines = Line.all.filter((line) => gates.has(line.id))
      const platforms = StationDirectory.platforms(draft.key, draft.plain, file.coordinates ?? {})
      const location = StationDirectory.locate(platforms, gateLines)
      // The station list knows every line that stops here, including ones whose riders tap at another line's gates.
      const otherLines = location
        ? platforms.flatMap((entry) => (entry.line && kilometresBetween(entry, location) < 1 ? [entry.line] : []))
        : []
      return new Station({ key: draft.key, names: draft.names, gates, otherLines, location })
    })
    return new StationDirectory(stations, file)
  }

  /** The station list's entries for one station: a position for each line that stops there. */
  private static platforms(key: string, name: string, coordinates: NonNullable<RawStationFile['coordinates']>): Platform[] {
    const alsoListedAs = Object.keys(SAME_STATION).filter((other) => SAME_STATION[other] === name)
    const listed = [name, OLD_NAMES[name], name.replace(/역$/, ''), `${name}역`].find((candidate) => candidate && coordinates[candidate])
    const entries = [listed, ...alsoListedAs]
      .flatMap((each) => (each && coordinates[each]) || [])
      .map(([railway, lat, lng]) => ({ line: Line.forRailway(railway, name), lat, lng }))
    // Two different stations share this name, so each keeps only its own lines.
    if (!SHARED_NAMES.has(name)) return entries
    return entries.filter((entry) => (entry.line?.id === 'gj') === key.endsWith('@gj'))
  }

  /** Where a station is: the middle of its platforms on the lines its gates belong to. */
  private static locate(platforms: Platform[], gateLines: readonly Line[]): LatLng | null {
    if (!platforms.length) return null
    const atOurGates = platforms.filter((entry) => entry.line && gateLines.includes(entry.line))
    const chosen = atOurGates.length ? atOurGates : platforms
    const centre = centreOf(chosen)
    // If the entries are far apart they are different stations with one name, and the middle is nowhere.
    return chosen.every((entry) => kilometresBetween(entry, centre) < 1) ? centre : chosen[0]
  }

  get(key: string): Station | undefined {
    return this.byKey.get(key)
  }

  /**
   * Finds stations by name in either language, forgiving spaces, hyphens and
   * nicknames ("hongdae"), and Korean first consonants ("ㅎㄷ"). Best matches
   * first, then the busiest. Pass `among` to search only some stations.
   */
  search(typed: string, { limit = 6, among }: { limit?: number; among?: (station: Station) => boolean } = {}): Station[] {
    const query = readQuery(typed)
    if (!query) return []
    return this.stations
      .flatMap((station) => {
        const score = !among || among(station) ? station.match(query) : null
        return score === null ? [] : [{ station, score }]
      })
      .sort((a, b) => a.score - b.score || b.station.ridership.total() - a.station.ridership.total())
      .slice(0, limit)
      .map((hit) => hit.station)
  }
}
