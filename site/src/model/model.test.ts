import { describe, expect, it } from 'vitest'

import { TrainCrowding, bandOf } from '@shared/model/crowding'
import type { LatLng } from '@shared/model/geo'
import { Line } from '@shared/model/line'
import { CrowdLevel, Place, PlaceDirectory, type RawPlaceFile } from '@shared/model/place'
import { SHORT_NAMES } from '@shared/model/place-names'
import { type RawStop, buildRoutes } from '@shared/model/route'
import { Ridership } from '@shared/model/ridership'
import { type RawStationFile, StationDirectory } from '@shared/model/station'
import { halfHour, seoulTime } from '@shared/model/seoul-time'
import { fold, initials, isInitials, readQuery } from '@shared/model/text'

// ---------- small made-up files in the collector's shape ----------

const hours = (at: number, value: number) => Array.from({ length: 24 }, (_, h) => (h === at ? value : 10))

const row = (line: string, station: string, label: string, peak: number, value: number) => ({
  line,
  station,
  label,
  on: hours(peak, value),
  off: hours(peak, value / 2),
})

const stationFile: RawStationFile = {
  stations: [
    row('2호선', '홍대입구', 'Hongik Univ.', 18, 9000),
    row('경의선', '홍대입구', 'Hongik Univ.', 18, 500),
    row('공항철도 1호선', '홍대입구', 'Hongik Univ.', 18, 2000),
    row('1호선', '서울역', 'Seoul Station', 18, 8000),
    row('경부선', '서울역', 'Seoul Station', 21, 900),
    row('2호선', '신촌', 'Sinchon', 17, 4000),
    row('경의선', '신촌', 'Sinchon', 17, 100),
    row('4호선', '총신대입구(이수)', 'Chongshin Univ.', 8, 2000),
    row('7호선', '이수', 'Isu', 18, 1500),
    row('경원선', '왕십리(성동구청)', 'Wangsimni', 18, 700),
    row('4호선', '명동', 'Myeong-dong', 18, 4000),
    // Hapjeong is the bigger station, but most people there walk in through the Line 2 gates.
    row('2호선', '합정', 'Hapjeong', 18, 6000),
    row('6호선', '합정', 'Hapjeong', 18, 2000),
    row('5호선', '공덕', 'Gongdeok', 18, 2500),
    row('6호선', '공덕', 'Gongdeok', 18, 3000),
    // Every tap at Yeonsinnae is filed under Line 3, though Line 6 stops there too.
    row('3호선', '연신내', 'Yeonsinnae', 18, 7000),
    { ...row('7호선', '상동', 'Sang-dong', 0, 0), on: new Array(24).fill(0), off: new Array(24).fill(0) },
  ],
  coordinates: {
    홍대입구: [['2호선', 37.5572, 126.9245], ['경의중앙선', 37.558, 126.9254]],
    신촌: [['2호선', 37.5551, 126.9369], ['경의중앙선', 37.5597, 126.9426]],
    서울역: [['1호선', 37.5562, 126.9721]],
    연신내: [['3호선', 37.6192, 126.921], ['6호선', 37.6186, 126.9206], ['수도권 광역급행철도', 37.6188, 126.9213]],
  },
}

const place = (name: string, label: string, level: string, people: number, time = '2026-11-22 21:00') => ({
  name,
  label,
  code: `POI-${label}`,
  readings: 1,
  first_reading: time,
  latest: { time, level, min: people - 500, max: people + 500 },
  grid: Array.from({ length: 7 }, () => new Array(24).fill(null)),
})

const placeFile: RawPlaceFile = {
  generated_at: '',
  places: [
    place('홍대입구역(2호선)', 'Hongik University station(Line 2)', '약간 붐빔', 18000),
    place('신촌·이대역', 'Sinchon·Ewha Womans University station', '여유', 30000),
    place('서울역', 'Seoul station', '보통', 9000),
    place('서울숲공원', 'Seoul Forest', '붐빔', 3000),
    place('남산공원', 'Namsan Park', '여유', 2000, '2026-11-22 18:00'), // a stale reading
  ],
}

const stations = StationDirectory.fromFile(stationFile)
const places = PlaceDirectory.fromFile(placeFile)

// ---------- tests ----------

describe('text', () => {
  it('folds names so spelling differences do not matter', () => {
    expect(fold('Myeong-dong')).toBe(fold('myeongdong'))
    expect(fold('Seoul National University station')).toBe(fold('Seoul Nat`l Univ.'))
    expect(fold('강남역')).toBe('강남')
  })

  it('reads Korean first consonants', () => {
    expect(initials('홍대입구')).toBe('ㅎㄷㅇㄱ')
    expect(isInitials('ㅎㄷ')).toBe(true)
    expect(isInitials('홍대')).toBe(false)
  })

  it('reads a search box, and finds nothing to search for in an empty one', () => {
    expect(readQuery(' Myeong-dong ')).toEqual({ text: 'myeongdong', initials: null })
    expect(readQuery('ㅎ ㄷ')?.initials).toBe('ㅎㄷ')
    expect(readQuery('   ')).toBeNull()
  })
})

describe('Seoul time', () => {
  it('reads a moment on Seoul\'s clock, wherever the reader is', () => {
    // 23:10 on Monday in UTC is ten past eight on Tuesday morning in Seoul.
    expect(seoulTime(new Date('2026-11-23T23:10:00Z'))).toEqual({ day: 1, hour: 8, minute: 10, clock: '08:10' })
    expect(seoulTime(new Date('2026-11-22T03:00:00Z')).day).toBe(6) // Sunday
  })

  it('writes midnight as 00, not 24', () => {
    expect(seoulTime(new Date('2026-11-23T15:05:00Z')).clock).toBe('00:05')
  })

  it('names the half hour a moment falls in', () => {
    expect(halfHour(new Date('2026-11-23T23:10:00Z'))).toEqual({ from: '08:00', to: '08:30' })
    expect(halfHour(new Date('2026-11-23T23:30:00Z'))).toEqual({ from: '08:30', to: '09:00' })
    // The last half hour of the day ends at midnight.
    expect(halfHour(new Date('2026-11-23T14:45:00Z'))).toEqual({ from: '23:30', to: '00:00' })
  })
})

describe('Ridership', () => {
  const ridership = new Ridership(hours(18, 100), hours(8, 300))

  it('answers for one hour or the whole day', () => {
    expect(ridership.total(8)).toBe(310)
    expect(ridership.total()).toBe(100 + 23 * 10 + 300 + 23 * 10)
  })

  it('adds several sets of gates together', () => {
    const both = Ridership.combine([ridership, new Ridership(hours(18, 1), hours(18, 1))])
    expect(both.on[18]).toBe(101)
    expect(both.total(18)).toBe(101 + 11)
  })
})

describe('StationDirectory', () => {
  it('makes one station of several lines and adds their gates together', () => {
    const hongdae = stations.get('홍대입구')!
    expect(hongdae.lines.map((line) => line.id)).toEqual(['2', 'gj', 'arex'])
    expect(hongdae.ridership.on[18]).toBe(11500)
  })

  it('files railway names under the line passengers know', () => {
    expect(stations.get('서울역')!.lines.map((line) => line.id)).toEqual(['1'])
    // Wangsimni is on the Gyeongwon railway but served by Gyeongui-Jungang trains.
    expect(stations.get('왕십리')!.lines.map((line) => line.id)).toEqual(['gj'])
  })

  it('keeps two stations with one name apart, and joins one station with two names', () => {
    expect(stations.get('신촌')!.lines.map((line) => line.id)).toEqual(['2'])
    expect(stations.get('신촌@gj')!.name('en')).toBe('Sinchon (Gyeongui-Jungang)')
    expect(stations.get('총신대입구')!.lines.map((line) => line.id)).toEqual(['4', '7'])
    expect(stations.get('이수')).toBeUndefined()
  })

  it('leaves out rows with no riders', () => {
    expect(stations.get('상동')).toBeUndefined()
  })

  it('places a station from the entries for its own lines', () => {
    expect(stations.get('신촌')!.location).toEqual({ lat: 37.5551, lng: 126.9369 })
    expect(stations.get('신촌@gj')!.location).toEqual({ lat: 37.5597, lng: 126.9426 })
    expect(stations.get('명동')!.location).toBeNull()
  })

  it('knows a line stops at a station even when it has no gates of its own there', () => {
    // Every tap at Yeonsinnae is filed under Line 3, though Line 6 stops there too.
    expect(stations.get('연신내')!.lines.map((line) => line.id)).toEqual(['3', '6'])
  })

  it('finds stations the way people type them', () => {
    const names = (text: string) => stations.search(text).map((station) => station.name('en'))
    expect(names('hongdae')).toEqual(['Hongik Univ.'])
    expect(names('myeongdong')).toEqual(['Myeong-dong'])
    expect(names('ㅎㄷ')).toEqual(['Hongik Univ.'])
    expect(names('isu')).toEqual(['Chongshin Univ. (Isu)'])
    expect(names('zzz')).toEqual([])
    expect(names('')).toEqual([])
  })

  it('puts an exact name before a longer one, then the busier station', () => {
    expect(stations.search('sinchon').map((station) => station.key)).toEqual(['신촌', '신촌@gj'])
    // The two that start with "h" come before the names with an "h" inside, and Hongdae has the busier gates.
    expect(stations.search('h').slice(0, 2).map((station) => station.key)).toEqual(['홍대입구', '합정'])
  })

  it('searches only among the stations asked for, and stops at the limit', () => {
    const onLine6 = (station: { lines: readonly { id: string }[] }) => station.lines.some((line) => line.id === '6')
    expect(stations.search('h', { among: onLine6 }).map((station) => station.key)).toEqual(['합정'])
    expect(stations.search('h', { limit: 1 }).map((station) => station.key)).toEqual(['홍대입구'])
  })
})

describe('PlaceDirectory', () => {
  it('drops readings much older than the newest', () => {
    expect(places.places.map((p) => p.name('en'))).not.toContain('Namsan Park')
    expect(places.newestClock).toBe('21:00')
  })

  it('ranks by how crowded each place is for its size, not by how many people it holds', () => {
    // Seoul Forest holds the fewest people but is the most crowded for its size.
    expect([...places.places].sort(Place.byCrowding).map((p) => p.name('en'))).toEqual([
      'Seoul Forest',
      'Hongik Univ. station',
      'Seoul station',
      'Sinchon·Ewha station',
    ])
  })

  it('lists the most crowded places, leaving out any that are only relaxed', () => {
    // Seoul Forest is crowded with 3,000 people; Sinchon·Ewha holds 30,000 and is relaxed.
    expect(places.mostCrowded(5).map((p) => p.name('en'))).toEqual(['Seoul Forest', 'Hongik Univ. station', 'Seoul station'])
    expect(places.mostCrowded(2).map((p) => p.name('en'))).toEqual(['Seoul Forest', 'Hongik Univ. station'])
    const quiet = PlaceDirectory.fromFile({ generated_at: '', places: [place('서울역', 'Seoul station', '여유', 9000)] })
    expect(quiet.mostCrowded(5)).toEqual([])
  })

  it('lists the places holding the most people, whatever their crowd level', () => {
    expect(places.mostPeople(3).map((p) => p.name('en'))).toEqual(['Sinchon·Ewha station', 'Hongik Univ. station', 'Seoul station'])
    // Listing leaves the directory's own order alone.
    expect(places.places[0].name('en')).toBe('Hongik Univ. station')
  })

  it('counts the places at each crowd level', () => {
    expect(places.levelCounts().map((entry) => entry.count)).toEqual([1, 1, 1, 1])
    expect(places.at(CrowdLevel.from('붐빔')).map((p) => p.name('en'))).toEqual(['Seoul Forest'])
  })

  it('gives a long official name a short one, and still finds the place by the full one', () => {
    const hongdae = places.places.find((p) => p.name('ko') === '홍대입구역(2호선)')!
    expect(hongdae.name('en')).toBe('Hongik Univ. station')
    expect(hongdae.name('ko')).toBe('홍대입구역(2호선)') // the Korean name is short already
    // Found by either name.
    expect(places.search('hongik univ').map((p) => p.code)).toEqual([hongdae.code])
    expect(places.search('hongik university').map((p) => p.code)).toEqual([hongdae.code])
  })

  it('puts the capitals in the city\'s English names right', () => {
    const named = (label: string) => PlaceDirectory.fromFile({ generated_at: '', places: [place('테스트', label, '여유', 1000)] }).places[0].name('en')
    expect(named('Jamsil Station')).toBe('Jamsil station')
    expect(named('Yeongdeungpo Time square')).toBe('Yeongdeungpo Times Square')
    expect(named('Nodeul island')).toBe('Nodeul Island')
    expect(named('Itaewon Antiques street')).toBe('Itaewon Antiques Street')
    expect(named('Seoul station')).toBe('Seoul station')
  })

  it('keeps every short name within what a headline can carry', () => {
    for (const short of Object.values(SHORT_NAMES)) {
      expect((short.en ?? '').length).toBeLessThanOrEqual(25)
      expect((short.ko ?? '').length).toBeLessThanOrEqual(13)
    }
  })

  it('finds places by name in either language, and gives everything for an empty search', () => {
    const names = (text: string) => places.search(text).map((p) => p.name('en'))
    expect(names('seoul')).toEqual(['Seoul station', 'Seoul Forest'])
    expect(names('홍대입구')).toEqual(['Hongik Univ. station'])
    expect(names('ㅅㅇㅅ')).toEqual(['Seoul Forest'])
    expect(names('zzz')).toEqual([])
    expect(names('')).toHaveLength(4)
  })
})

// ---------- the forecast and the usual ----------

describe('a place against its forecast and its usual', () => {
  const reading = (level: string, people: number, more: object = {}) => ({ time: '2026-11-23 18:00', level, min: people - 500, max: people + 500, ...more })
  const grid = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => null))
  const place = (code: string, latest: object, usual: { people: number; days: number } | null = null) =>
    ({ name: code, label: code, code, readings: 1, first_reading: '2026-11-22 10:00', latest, usual, grid }) as RawPlaceFile['places'][number]
  const forecast = [
    { time: '2026-11-23 19:00', level: '약간 붐빔', min: 9000, max: 11000 },
    { time: '2026-11-23 20:00', level: '붐빔', min: 14000, max: 16000 },
    { time: '2026-11-23 21:00', level: '붐빔', min: 12000, max: 14000 },
  ]
  const directory = PlaceDirectory.fromFile({
    generated_at: '',
    places: [
      // A big district at its usual, a smaller one at twice its usual, and one too new to have a usual.
      place('HOME', reading('여유', 60000), { people: 60000, days: 6 }),
      place('NIGHT', reading('보통', 8000, { forecast }), { people: 4000, days: 6 }),
      place('NEW', reading('여유', 20000), { people: 100, days: 1 }),
    ],
  })

  it('compares a place with its own usual for the hour', () => {
    expect(directory.get('NIGHT')!.versusUsual).toBe(1) // twice its usual
    expect(directory.get('HOME')!.versusUsual).toBe(0)
    expect(directory.get('NIGHT')!.usualStep).toBe(5) // much busier
    expect(directory.get('HOME')!.usualStep).toBe(2) // about usual
    expect(directory.get('NEW')!.usualStep).toBeNull() // one earlier day is not a usual
  })

  it('reads the city\'s forecast, hour by hour', () => {
    const night = directory.get('NIGHT')!
    expect(night.forecast.map((hour) => [hour.hour, hour.level.rank, hour.people])).toEqual([
      [19, 2, 10000],
      [20, 3, 15000],
      [21, 3, 13000],
    ])
    expect(directory.get('HOME')!.forecast).toEqual([])
  })

  it('says the forecast in one fact: the highest level ahead and the hours it holds', () => {
    // Slightly crowded at 19:00, then crowded for the two hours from 20:00.
    const peak = directory.get('NIGHT')!.forecastPeak!
    expect([peak.level.rank, peak.from, peak.to, peak.throughout]).toEqual([3, 20, 22, false])
    expect(directory.get('HOME')!.forecastPeak).toBeNull()

    const hours = (levels: string[], start = 22) => levels.map((level, index) => ({ time: `2026-11-23 ${String((start + index) % 24).padStart(2, '0')}:00`, level, min: 900, max: 1100 }))
    const more = PlaceDirectory.fromFile({
      generated_at: '',
      places: [
        place('FLAT', reading('여유', 1000, { forecast: hours(['여유', '여유', '여유']) })),
        // The top level comes twice. The first stretch is the one named, and it ends at midnight.
        place('TWICE', reading('여유', 1000, { forecast: hours(['보통', '약간 붐빔', '보통', '약간 붐빔']) })),
      ],
    })
    const flat = more.get('FLAT')!.forecastPeak!
    expect([flat.level.rank, flat.from, flat.to, flat.throughout]).toEqual([0, 22, 1, true])
    const twice = more.get('TWICE')!.forecastPeak!
    expect([twice.level.rank, twice.from, twice.to, twice.throughout]).toEqual([2, 23, 0, false])
  })

  it('knows the moment of the newest reading', () => {
    expect(directory.readAt!.toISOString()).toBe('2026-11-23T09:00:00.000Z') // 18:00 in Seoul
  })
})

describe('a place\'s week', () => {
  // Quiet all week except Saturday evening, which the city rates crowded.
  const grid: (number | null)[][] = Array.from({ length: 7 }, () => new Array(24).fill(1000))
  const levels: (number | null)[][] = Array.from({ length: 7 }, () => new Array(24).fill(0))
  grid[5][18] = 9000
  grid[5][19] = 5000
  grid[0][3] = null // nothing recorded yet at three on a Monday morning
  levels[5][18] = 3
  levels[5][19] = 2
  levels[0][3] = null
  const raw = { name: '성수', label: 'Seongsu', code: 'WEEK', readings: 1, first_reading: '2026-11-22 10:00', latest: { time: '2026-11-23 18:00', level: '여유', min: 900, max: 1100 }, grid }
  const withLevels = PlaceDirectory.fromFile({ generated_at: '', level_names: ['여유', '보통', '약간 붐빔', '붐빔'], places: [{ ...raw, levels }] }).get('WEEK')!
  const older = PlaceDirectory.fromFile({ generated_at: '', places: [raw] }).get('WEEK')!

  it('reads the level the city usually gives each hour', () => {
    expect(withLevels.usualLevels![5][18]).toBe(CrowdLevel.crowded)
    expect(withLevels.usualLevels![5][19]!.korean).toBe('약간 붐빔')
    expect(withLevels.usualLevels![2][9]!.rank).toBe(0)
    expect(withLevels.usualLevels![0][3]).toBeNull()
  })

  it('goes without the levels when the file is an older one', () => {
    expect(older.usualLevels).toBeNull()
  })

  it('finds the busiest hour of the week', () => {
    expect(withLevels.busiestHour).toEqual({ day: 5, hour: 18 })
  })

  it('measures an hour against the place\'s own quietest and busiest', () => {
    expect(withLevels.weekShare(1000)).toBe(0)
    expect(withLevels.weekShare(9000)).toBe(1)
    expect(withLevels.weekShare(5000)).toBe(0.5)
  })
})

// ---------- drawing the lines ----------

describe('the order of stops along a line', () => {
  const at = (n: number): LatLng => ({ lat: 37.5 + n / 1000, lng: 127 })
  const where: Record<string, LatLng> = Object.fromEntries('abcdefghij'.split('').map((name, n) => [name, at(n)]))
  const routes = (stops: RawStop[]) => buildRoutes(stops, (_line, name) => where[name] ?? null)
  const order = (path: { name: string }[]) => path.map((stop) => stop.name).join('')

  it('sorts by stop number, whatever order the list is in', () => {
    const [line3] = routes([['03호선', '312', 'c'], ['03호선', '310', 'a'], ['03호선', '311', 'b']])
    expect(line3.line.id).toBe('3')
    expect(line3.paths.map(order)).toEqual(['abc'])
  })

  it('closes Line 2 into a circle and hangs its spurs off the right stop', () => {
    const [line2] = routes([['02호선', '201', 'a'], ['02호선', '202', 'b'], ['02호선', '203', 'c'], ['02호선', '202-1', 'd'], ['02호선', '202-2', 'e']])
    expect(line2.paths.map(order)).toEqual(['abca', 'bde'])
  })

  it('joins a branch numbered with a P to the stop before it', () => {
    const [line5] = routes([['05호선', '547', 'a'], ['05호선', '548', 'b'], ['05호선', '549', 'c'], ['05호선', 'P549', 'd'], ['05호선', 'P550', 'e']])
    expect(line5.paths.map(order)).toEqual(['abc', 'bde'])
  })

  it('names a fork station\'s ways by the main run, not by the branch that starts there', () => {
    const forked = StationDirectory.fromFile({
      stations: [row('5호선', '천호', 'Cheonho', 8, 100), row('5호선', '강동', 'Gangdong', 8, 100), row('5호선', '길동', 'Gil-dong', 8, 100), row('5호선', '둔촌동', 'Dunchon-dong', 8, 100), row('5호선', '마천', 'Macheon', 8, 100)],
      coordinates: { 천호: [['5호선', 37.5386, 127.1236]], 강동: [['5호선', 37.5358, 127.1325]], 길동: [['5호선', 37.5379, 127.14]], 둔촌동: [['5호선', 37.5278, 127.1362]], 마천: [['5호선', 37.4949, 127.1527]] },
      // The branch is listed first, as it is in the real file.
      stops: [['05호선', 'P549', '둔촌동'], ['05호선', 'P555', '마천'], ['05호선', '547', '천호'], ['05호선', '548', '강동'], ['05호선', '549', '길동']],
    })
    const line5 = Line.get('5')
    expect(forked.ends(line5, forked.get('강동')!)).toEqual({ back: '천호', on: '길동' })
    // A stop along the branch is still named by the branch.
    expect(forked.ends(line5, forked.get('둔촌동')!)).toEqual({ back: '강동', on: '마천' })
    // The other arm sets out to its own first stop, which is not the main run's next one.
    expect(forked.neighbours(line5, forked.get('강동')!)).toEqual({ code: '548', back: '천호', on: '길동' })
    expect(forked.stopToward(line5, forked.get('강동')!, '마천')).toBe('둔촌동')
    expect(forked.stopToward(line5, forked.get('마천')!, '강동')).toBe('둔촌동')
    expect(forked.stopToward(line5, forked.get('길동')!, '마천')).toBeNull()
  })

  it('gives a station its stop number and the stop on either side', () => {
    const name = (station: string) => row('2호선', station, station, 8, 100)
    const spot = (n: number): [string, number, number][] => [['2호선', 37.5 + n / 1000, 127]]
    const directory = StationDirectory.fromFile({
      stations: [name('시청'), name('을지로입구'), name('충정로'), row('3호선', '충정로', 'c', 8, 100), row('3호선', '구파발', 'g', 8, 100), row('3호선', '연신내', 'y', 8, 100)],
      coordinates: { 시청: spot(1), 을지로입구: spot(2), 충정로: [...spot(3), ['3호선', 37.503, 127]], 구파발: [['3호선', 37.51, 127]], 연신내: [['3호선', 37.52, 127]] },
      stops: [['02호선', '201', '시청'], ['02호선', '202', '을지로입구'], ['02호선', '243', '충정로'], ['03호선', '320', '구파발'], ['03호선', '321', '연신내'], ['03호선', '322', '충정로']],
    })
    const [line2, line3] = [Line.get('2'), Line.get('3')]
    expect(directory.neighbours(line2, directory.get('을지로입구')!)).toEqual({ code: '202', back: '시청', on: '충정로' })
    // The circle's first stop comes after its last.
    expect(directory.neighbours(line2, directory.get('시청')!)).toEqual({ code: '201', back: '충정로', on: '을지로입구' })
    expect(directory.neighbours(line2, directory.get('충정로')!)).toEqual({ code: '243', back: '을지로입구', on: '시청' })
    // A line's last stop has nothing after it, and each line at a station has its own number.
    expect(directory.neighbours(line3, directory.get('충정로')!)).toEqual({ code: '322', back: '연신내', on: null })
    expect(directory.neighbours(line3, directory.get('구파발')!)).toEqual({ code: '320', back: null, on: '연신내' })
    expect(directory.neighbours(line3, directory.get('시청')!)).toBeNull()
  })

  it('sets a line\'s number in dark or white, whichever reads better on its colour', () => {
    expect(Line.get('1').ink).toBe('#FFFFFF')
    expect(Line.get('2').ink).toBe('#11161D')
    expect(Line.get('6').ink).toBe('#11161D')
  })

  it('moves a line\'s colour under its number only when the number would not read, and only just', () => {
    // Most colours stay as the operator has them.
    for (const id of ['1', '2', '3', '4', '6'] as const) expect(Line.get(id).dot).toBe(Line.get(id).color)
    // Lines 5, 7 and 8 fall a little short with either ink.
    expect(Line.get('5').dot).toBe('#9B6FAE')
    expect(Line.get('7').dot).toBe('#727C00')
    expect(Line.get('8').dot).toBe('#E4186B')
  })

  it('goes on from Eungam to the stop after the loop, not the first stop round it', () => {
    const name = (station: string) => row('6호선', station, station, 8, 100)
    const spot = (n: number): [string, number, number][] => [['6호선', 37.6 + n / 1000, 126.9]]
    const directory = StationDirectory.fromFile({
      stations: [name('응암'), name('역촌'), name('구산'), name('새절')],
      coordinates: { 응암: spot(0), 역촌: spot(1), 구산: spot(2), 새절: spot(3) },
      stops: [['06호선', '610', '응암'], ['06호선', '611', '역촌'], ['06호선', '615', '구산'], ['06호선', '616', '새절']],
    })
    const line6 = Line.get('6')
    expect(directory.neighbours(line6, directory.get('응암')!)).toEqual({ code: '610', back: null, on: '새절' })
    expect(directory.stopToward(line6, directory.get('응암')!, '역촌')).toBe('역촌')
    expect(directory.neighbours(line6, directory.get('구산')!)).toEqual({ code: '615', back: '역촌', on: '응암' })
    expect(directory.neighbours(line6, directory.get('새절')!)).toEqual({ code: '616', back: '응암', on: null })
  })

  it('passes Eungam twice on the Line 6 loop', () => {
    const [line6] = routes([['06호선', '610', 'a'], ['06호선', '611', 'b'], ['06호선', '615', 'c'], ['06호선', '616', 'd']])
    expect(line6.paths.map(order)).toEqual(['abcad'])
  })

  it('skips lines the site does not show, and stops it cannot place', () => {
    expect(routes([['신분당선', 'D10', 'a'], ['신분당선', 'D11', 'b']])).toEqual([])
    const [line3] = routes([['03호선', '310', 'a'], ['03호선', '311', 'nowhere'], ['03호선', '312', 'c']])
    expect(line3.paths.map(order)).toEqual(['ac'])
  })
})


// ---------- how full the trains are ----------

describe('train crowding', () => {
  const slots = ['07:30', '08:00', '08:30']
  const directory = StationDirectory.fromFile({
    stations: [row('2호선', '사당', 'Sadang', 8, 900), row('4호선', '사당', 'Sadang', 8, 100), row('2호선', '방배', 'Bangbae', 8, 100), row('2호선', '서초', 'Seocho', 8, 100), row('3호선', '교대', 'Gyodae', 8, 100)],
  })
  const crowding = new TrainCrowding(
    {
      file: 'test.xlsx',
      as_of: '2026-09-30',
      slots,
      rows: [
        ['weekday', 2, '226', '사당', '외선', [90, 144.8, 120]],
        ['weekday', 2, '226', '사당', '내선', [40, 60, 50]],
        ['weekday', 2, '225', '방배', '내선', [30, 50, 146.3]],
        ['weekday', 2, '224', '서초', '내선', [130, 90, 40]],
        ['sunday', 2, '226', '사당', '외선', [10, 20, 15]],
        ['weekday', 2, '999', '어디에도없는역', '내선', [200, 200, 200]], // a stop the site does not know is left out
      ],
    },
    (n) => Line.all.find((line) => line.digit === String(n)) ?? null,
    (line, name) => directory.stationAt(line, name),
  )
  const line2 = Line.get('2')
  const sadang = directory.get('사당')!
  const seocho = directory.get('서초')!

  it('reads a station, direction and day', () => {
    expect(crowding.through(line2, sadang, 'back', 'weekday')).toEqual([90, 144.8, 120]) // the outer loop
    expect(crowding.through(line2, sadang, 'on', 'weekday')).toEqual([40, 60, 50]) // the inner loop
    expect(crowding.through(line2, sadang, 'back', 'sunday')).toEqual([10, 20, 15])
    expect(crowding.through(line2, sadang, 'back', 'saturday')).toBeNull()
  })

  it('knows which stations it covers, busiest first', () => {
    expect(crowding.stations.map((station) => station.key)).toEqual(['사당', '방배', '서초'])
    expect(crowding.covers(sadang)).toBe(true)
    expect(crowding.covers(directory.get('교대')!)).toBe(false)
  })

  it('says how each direction feels now, and what comes next', () => {
    // At 07:30 the outer loop is already crowded and never eases; the inner loop has room and stays that way.
    const [outer, inner] = crowding.outlooks(sadang, 'weekday', 0)
    expect([outer.heading, outer.band, outer.ahead]).toEqual(['back', 2, { kind: 'staysCrowded' }])
    expect([inner.heading, inner.band, inner.ahead]).toEqual(['on', 1, { kind: 'staysClear' }])
    // On a Sunday you get a seat all day.
    expect(crowding.outlooks(sadang, 'sunday', 1).map((each) => [each.band, each.ahead?.kind])).toEqual([[0, 'staysClear']])
  })

  it('names the time a train gets crowded, or eases', () => {
    const [bangbae] = crowding.outlooks(directory.get('방배')!, 'weekday', 0)
    // Seats at 07:30, standing at 08:00, a hell train at 08:30.
    expect([bangbae.band, bangbae.ahead]).toEqual([0, { kind: 'crowds', at: '08:30' }])
    expect(crowding.outlooks(seocho, 'weekday', 0)[0].ahead).toEqual({ kind: 'eases', at: '08:30' })
  })

  it('looks at the whole day when no trains are running yet', () => {
    const [outer, inner] = crowding.outlooks(sadang, 'weekday', null)
    expect([outer.band, outer.ahead]).toEqual([null, { kind: 'crowds', at: '07:30' }])
    expect([inner.band, inner.ahead]).toEqual([null, { kind: 'staysClear' }])
  })

  it('takes a row of zeros to mean no figures, not empty trains', () => {
    // The rows as Seoul Metro files them for Seongsu, where a branch leaves the loop, and for Banghwa, the end of Line 5.
    const junction = StationDirectory.fromFile({ stations: [row('2호선', '성수', 'Seongsu', 8, 500), row('5호선', '방화', 'Banghwa', 8, 100)] })
    const filed = new TrainCrowding(
      {
        file: 'test.xlsx',
        as_of: '2026-09-30',
        slots,
        rows: [
          ['weekday', 2, '211', '성수', '내선', [56.4, 68.6, 74.9]],
          ['weekday', 2, '211', '성수', '외선', [0, 0, 0]], // the outer loop is not here...
          ['weekday', 2, '9001', '성수E', '내선', [0, 0, 0]],
          ['weekday', 2, '9001', '성수E', '외선', [50.8, 60.6, 61.9]], // ...it is here
          ['weekday', 2, '9002', '성수', '내선', [0, 0, 0]],
          ['weekday', 2, '9002', '성수', '외선', [44.3, 71.1, 53.5]], // the branch to Sinseol-dong
          ['weekday', 5, '2511', '방화', '상선', [0, 0, 0]], // no train leaves the last stop this way
          ['weekday', 5, '2511', '방화', '하선', [20, 45, 30]],
        ],
      },
      (n) => Line.all.find((line) => line.digit === String(n)) ?? null,
      (line, name) => junction.stationAt(line, name),
    )
    const seongsu = junction.get('성수')!
    expect(filed.through(line2, seongsu, 'on', 'weekday')).toEqual([56.4, 68.6, 74.9])
    expect(filed.through(line2, seongsu, 'back', 'weekday')).toEqual([50.8, 60.6, 61.9])
    // At 18:30 the outer loop is standing room, where zeros would have promised a seat. The branch has a card of its own, after the two main ways.
    expect(filed.outlooks(seongsu, 'weekday', 2).map((each) => [each.heading, each.toward, each.band])).toEqual([
      ['back', null, 1],
      ['on', null, 1],
      ['on', '신설동', 1],
    ])
    // The branch's stop numbers rise away from Seongsu, so its trains go `on`, though the file names them the outer way.
    expect(filed.through(line2, seongsu, 'on', 'weekday', '신설동')).toEqual([44.3, 71.1, 53.5])
    // A last stop has one way to go, and one card.
    expect(filed.outlooks(junction.get('방화')!, 'weekday', 1).map((each) => each.heading)).toEqual(['on'])
  })

  it('gives a fork, a loop and a line the station list leaves out a card each', () => {
    // Gangdong, where Line 5 forks; Eungam, where Line 6's loop sets out; Kkachisan, whose taps are all filed under Line 5.
    const odd = StationDirectory.fromFile({ stations: [row('5호선', '강동', 'Gangdong', 8, 300), row('6호선', '응암', 'Eungam', 8, 200), row('5호선', '까치산', 'Kkachisan', 8, 100)] })
    const filed = new TrainCrowding(
      {
        file: 'test.xlsx',
        as_of: '2026-09-30',
        slots,
        rows: [
          ['weekday', 5, '2549', '강동', '상선', [82.2, 76.2, 48.5]],
          ['weekday', 5, '2549', '강동(하남검단산)', '하선', [60.9, 27.1, 130]],
          ['weekday', 5, '9005', '강동(마천)', '하선', [66.7, 56.1, 46.9]],
          ['weekday', 6, '9006', '응암S', '하선', [22.1, 16.9, 40.4]],
          ['weekday', 6, '2611', '응암', '상선', [0, 0, 0]],
          ['weekday', 6, '2611', '응암', '하선', [64.4, 39.6, 24.5]],
          ['weekday', 5, '2519', '까치산', '상선', [20, 30, 25]],
          ['weekday', 2, '260', '까치산', '외선', [56.4, 56.6, 36.2]],
        ],
      },
      (n) => Line.all.find((line) => line.digit === String(n)) ?? null,
      (line, name) => odd.stationAt(line, name),
    )
    const cards = (key: string) => filed.outlooks(odd.get(key)!, 'weekday', 2).map((each) => [each.line.id, each.heading, each.toward, each.loop, each.now])
    expect(cards('강동')).toEqual([
      ['5', 'back', null, false, 48.5],
      ['5', 'on', null, false, 130], // the arm to Hanam Geomdansan, a hell train at this hour
      ['5', 'on', '마천', false, 46.9], // the arm to Macheon, with room
    ])
    expect(cards('응암')).toEqual([
      ['6', 'on', null, false, 24.5],
      ['6', 'on', '역촌', true, 40.4],
    ])
    // A line the station is not listed under comes after the ones it is.
    expect(cards('까치산')).toEqual([
      ['5', 'back', null, false, 25],
      ['2', 'back', null, false, 36.2],
    ])
  })

  it('knows which of a station\'s lines it has no figures for', () => {
    // Line 1 at Sindorim is another operator's stretch. The Gyeongui line was never going to be here, and is not reported.
    const mixed = StationDirectory.fromFile({ stations: [row('2호선', '신도림', 'Sindorim', 8, 500), row('1호선', '신도림', 'Sindorim', 8, 400), row('2호선', '홍대입구', 'Hongik Univ.', 8, 300), row('경의선', '홍대입구', 'Hongik Univ.', 8, 100)] })
    const filed = new TrainCrowding(
      { file: 'test.xlsx', as_of: '2026-09-30', slots, rows: [['weekday', 2, '234', '신도림', '내선', [133.3, 94.6, 65.4]], ['weekday', 2, '239', '홍대입구', '내선', [50, 60, 70]]] },
      (n) => Line.all.find((line) => line.digit === String(n)) ?? null,
      (line, name) => mixed.stationAt(line, name),
    )
    expect(filed.uncovered(mixed.get('신도림')!).map((line) => line.id)).toEqual(['1'])
    expect(filed.uncovered(mixed.get('홍대입구')!)).toEqual([])
  })

  it('knows which of a station\'s lines it has figures for', () => {
    // Line 9 and the Gyeongui line are outside the figures; Line 1 at Sindorim is another operator's stretch.
    const mixed = StationDirectory.fromFile({ stations: [row('2호선', '신도림', 'Sindorim', 8, 500), row('1호선', '신도림', 'Sindorim', 8, 400), row('3호선', '고속터미널', 'Express Bus Terminal', 8, 300), row('7호선', '고속터미널', 'Express Bus Terminal', 8, 200), row('9호선', '고속터미널', 'Express Bus Terminal', 8, 100), row('경의선', '홍대입구', 'Hongik Univ.', 8, 100)] })
    const filed = new TrainCrowding(
      { file: 'test.xlsx', as_of: '2026-09-30', slots, rows: [['weekday', 2, '234', '신도림', '내선', [133.3, 94.6, 65.4]], ['weekday', 7, '734', '고속터미널', '상선', [50, 60, 70]], ['weekday', 3, '339', '고속터미널', '상선', [50, 60, 70]]] },
      (n) => Line.all.find((line) => line.digit === String(n)) ?? null,
      (line, name) => mixed.stationAt(line, name),
    )
    expect(filed.covered(mixed.get('신도림')!).map((line) => line.id)).toEqual(['2'])
    // In the station's own order, whatever order the figures came in.
    expect(filed.covered(mixed.get('고속터미널')!).map((line) => line.id)).toEqual(['3', '7'])
    expect(filed.covered(mixed.get('홍대입구')!)).toEqual([])
  })

  it('reads the two ways along the Seongsu branch the right way round', () => {
    const branch = StationDirectory.fromFile({ stations: [row('2호선', '용답', 'Yongdap', 8, 100), row('2호선', '신설동', 'Sinseol-dong', 8, 100), row('1호선', '신설동', 'Sinseol-dong', 8, 300)] })
    const filed = new TrainCrowding(
      {
        file: 'test.xlsx',
        as_of: '2026-09-30',
        slots,
        rows: [
          ['weekday', 2, '244', '용답', '내선', [44.8, 72.7, 81.2]], // the morning rush, in to Seongsu
          ['weekday', 2, '244', '용답', '외선', [9.7, 15.6, 15.7]],
          ['weekday', 2, '246', '신설동', '내선', [30, 40, 35]], // the only trains leaving the branch's last stop
          ['weekday', 2, '246', '신설동', '외선', [0, 0, 0]],
          ['weekday', 1, '126', '신설동', '상선', [50, 60, 70]], // Line 1 at the same station is filed the usual way
        ],
      },
      (n) => Line.all.find((line) => line.digit === String(n)) ?? null,
      (line, name) => branch.stationAt(line, name),
    )
    const yongdap = branch.get('용답')!
    const sinseol = branch.get('신설동')!
    expect(filed.through(line2, yongdap, 'back', 'weekday')).toEqual([44.8, 72.7, 81.2]) // back toward Seongsu
    expect(filed.through(line2, yongdap, 'on', 'weekday')).toEqual([9.7, 15.6, 15.7]) // on toward Sinseol-dong
    expect(filed.through(line2, sinseol, 'back', 'weekday')).toEqual([30, 40, 35])
    expect(filed.through(line2, sinseol, 'on', 'weekday')).toBeNull()
    expect(filed.through(Line.get('1'), sinseol, 'back', 'weekday')).toEqual([50, 60, 70])
  })

  it('knows how full the fullest half hour gets', () => {
    expect(crowding.outlooks(sadang, 'weekday', 1).map((each) => each.worst)).toEqual([144.8, 60])
  })

  it('turns a percentage into how the train feels', () => {
    expect([10, 34, 79.9, 80, 119.9, 120].map(bandOf)).toEqual([0, 1, 1, 2, 2, 3])
  })

  it('finds the half hour a moment in Seoul falls in', () => {
    expect(crowding.slotAt(new Date('2026-11-23T23:10:00Z'))).toBe(1) // 08:10 in Seoul
    expect(crowding.slotAt(new Date('2026-11-23T03:00:00Z'))).toBeNull() // noon is outside this short table
    expect(TrainCrowding.today(new Date('2026-11-21T03:00:00Z'))).toBe('saturday')
  })

  it('counts the trains after midnight as the day before', () => {
    // Ten past midnight on Saturday morning in Seoul: Friday's last trains are still running.
    expect(TrainCrowding.today(new Date('2026-11-20T15:10:00Z'))).toBe('weekday')
    // The same on Sunday and on Monday morning.
    expect(TrainCrowding.today(new Date('2026-11-21T15:10:00Z'))).toBe('saturday')
    expect(TrainCrowding.today(new Date('2026-11-22T15:10:00Z'))).toBe('sunday')
    // By one in the morning the trains have stopped, and the day is the one whose trains come next.
    expect(TrainCrowding.today(new Date('2026-11-20T16:00:00Z'))).toBe('saturday')
  })

  it('takes a zero inside a row to mean no train, not an empty one', () => {
    const late = new TrainCrowding(
      {
        file: 'test.xlsx',
        as_of: '2026-09-30',
        slots: ['23:30', '00:00', '00:30'],
        rows: [
          ['saturday', 2, '226', '사당', '내선', [41.6, 0, 0]], // the last train has gone by midnight
          ['weekday', 2, '226', '사당', '내선', [0, 20.8, 12]], // none in the first half hour
        ],
      },
      (n) => Line.all.find((line) => line.digit === String(n)) ?? null,
      (line, name) => directory.stationAt(line, name),
    )
    expect(late.through(line2, sadang, 'on', 'saturday')).toEqual([41.6, null, null])
    // After the last train: no band, and nothing ahead to say.
    expect(late.outlooks(sadang, 'saturday', 1).map((each) => [each.now, each.band, each.ahead])).toEqual([[null, null, null]])
    // Before the first: no band yet, and the rest of the day still to come.
    expect(late.outlooks(sadang, 'weekday', 0).map((each) => [each.band, each.ahead])).toEqual([[null, { kind: 'staysClear' }]])
  })
})
