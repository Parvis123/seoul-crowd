import { createContext, useContext } from 'react'

export type Lang = 'en' | 'ko'

/** Each language: what it calls itself, for a screen reader, and the three letters the language menu shows beside its flag. */
export const LANGUAGES: readonly { code: Lang; name: string; short: string }[] = [
  { code: 'en', name: 'English', short: 'ENG' },
  { code: 'ko', name: '한국어', short: 'KOR' },
]

const en = {
  title: 'Seoul crowd',
  language: 'Language',
  loadFailedTitle: "The figures didn't load",
  loadFailedBody: 'Check your connection, then reload the page.',

  themeDark: 'Dark mode',

  // Each headline has a few wordings; one is chosen per visit.
  headlineCrowded: [
    (place: string) => `${place} is packed right now.`,
    (place: string) => `${place} is currently crowded.`,
    (place: string) => `${place} is crammed right now.`,
  ],
  headlineCount: (count: number) => (count === 1 ? '1 place is packed right now.' : `${count} places are packed right now.`),
  // Not crowded is all the readings say. Whether that is usual for the city, they do not.
  headlineQuiet: ['Seoul is quiet right now.'],
  headlineNight: ['Seoul is sleeping.', 'Seoul is asleep.'],
  headlineOthers: (count: number) => (count === 1 ? 'So is 1 other place.' : `So are ${count} other places.`),
  headlineNowhere: 'Nowhere is crowded.',
  // With the newest reading over an hour old, nothing is said to be so "right now".
  headlineCrowdedStale: (place: string) => `${place} was crowded.`,
  headlineCountStale: (count: number) => (count === 1 ? '1 place was crowded.' : `${count} places were crowded.`),
  headlineOthersStale: (count: number) => (count === 1 ? 'So was 1 other place.' : `So were ${count} other places.`),
  headlineNowhereStale: 'Nowhere was crowded.',

  range: (min: string, max: string) => `${min} to ${max}`,

  levels: { 붐빔: 'Crowded', '약간 붐빔': 'Slightly crowded', 보통: 'Normal', 여유: 'Relaxed' } as Record<string, string>,

  // The city gives a range, which is already an estimate, so it needs no "about".
  panelNow: (range: string) => `${range} people`,
  // The place panel's headline, by crowd level, relaxed first.
  panelHeadline: ['Relaxed right now.', 'Normal right now.', 'Slightly crowded right now.', 'Crowded right now.'],
  panelHeadlineStale: ['Relaxed at the last reading.', 'Normal at the last reading.', 'Slightly crowded at the last reading.', 'Crowded at the last reading.'],
  usuallyLevel: (level: string) => `Usually ${level.toLowerCase()}`,
  close: 'Close',
  // The grid is each hour's average over the weeks on record, not this week.
  weekTitle: 'A usual week here',
  // The readout, while it shows the hour it is now.
  weekNow: (time: string) => `Now · ${time}`,
  weekBusiest: (day: string, time: string) => `Busiest on ${day}s around ${time}.`,
  cellEmpty: (time: string) => `${time}: no reading yet`,
  noReading: 'No reading yet',
  aboutPeople: (people: string) => `About ${people} people`,
  cellPeople: (time: string, people: string) => `${time}: about ${people} people`,
  cellLevel: (time: string, level: string, people: string) => `${time}: usually ${level.toLowerCase()}, about ${people} people`,
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  daysLong: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],

  hour: (h: number) => `${String(h).padStart(2, '0')}:00`,

  forecastTitle: 'The next 12 hours',
  forecastColumn: (hour: string, level: string, range: string) => `${hour}: ${level}, ${range} people`,

  copyLink: 'Copy a link to this place',
  linkCopied: 'Link copied',
  linkCopyFailed: 'Could not copy the link. Copy it from the address bar instead.',

  nearDenied: 'Location is blocked for this site. Allow it in the browser, then try again.',
  nearFailed: 'Could not find where you are. Search for your station instead.',
  nearFar: 'You are outside Seoul. Search for a station instead.',

  loading: 'Loading the latest figures',
  // When the city took the readings, and how long ago. Past an hour it is the last reading, and past two days its age is in days.
  readingFresh: (time: string, minutes: number) =>
    `Reading from ${time} in Seoul, ${minutes < 1 ? 'just now' : minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`}`,
  readingStale: (time: string, hours: number) =>
    `Last reading ${time} in Seoul, ${hours < 48 ? (hours === 1 ? '1 hour ago' : `${hours} hours ago`) : `${Math.round(hours / 24)} days ago`}`,

  routeToward: (station: string) => `toward ${station}`,
  // Line 6 ends in a one-way loop, and at Eungam one platform's trains set out round it.
  routeLoop: (station: string) => `round the loop, toward ${station}`,
  noFigures: (lines: string[]) => `Seoul Metro has no figures for ${lines.join(' or ')} at this station.`,
  routeInner: 'inner loop, clockwise',
  routeOuter: 'outer loop, anticlockwise',

  trainsBar: (time: string, verdict: string) => `${time}: ${verdict}`,

  navTrains: 'Trains',
  navPlaces: 'Places',
  navLabel: 'Screen',
  pickTitle: ['Is it hell train time?', 'How full is your train?'],
  pickHint: 'Search for your station to find out.',
  pickSearch: 'Search for a station',
  pickNearest: 'Find my nearest station',
  pickNone: 'No station by that name on Lines 1 to 8.',
  pickBusy: 'Or try a busy one',
  pickBack: (station: string) => `Back to ${station}`,
  changeStation: 'Change station',
  verdicts: ['You’ll get a seat', 'Standing, with room', 'Crowded', 'Hell train'],
  // The name board above the headline says which station, so the headline does not.
  verdictHeadline: (band: number | null) =>
    band === null ? 'No trains right now.' : ['You’ll get a seat.', 'You’ll stand, with room.', 'Crowded right now.', 'Hell train time.'][band],
  // The name board, for a screen reader: what the board is, and the ring that holds a line's stop number.
  boardLabel: 'This station',
  // The Places board: the city's name, and its name in the other language beneath.
  city: 'Seoul',
  cityOther: '서울',
  stopLabel: (line: string, stop: string) => `${line}, ${stop}`,
  trainNone: 'No trains in this half hour',
  // What comes next today for the trains one way: see `Ahead` in the crowding model.
  ahead: {
    eases: (time: string) => `Eases around ${time}.`,
    crowds: (time: string) => `Gets crowded around ${time}.`,
    staysCrowded: 'Crowded until the last train.',
    staysClear: 'Not crowded for the rest of the day.',
  },
  // Against the place's usual for this hour. The crowd level beside it is against its last four weeks, so the two can differ.
  usualWords: [
    'Much quieter than usual for this hour',
    'Quieter than usual for this hour',
    'About as busy as usual for this hour',
    'A little busier than usual for this hour',
    'Busier than usual for this hour',
    'Much busier than usual for this hour',
  ],
  // The two short lists on Places. The sentence under each title says what its list is ranked by, since the two titles sound alike.
  listCrowded: 'Most crowded',
  listCrowdedNote: 'Compared with what is usual for each place.',
  listPeople: 'Most people',
  listPeopleNote: 'In total, whether crowded or not.',
  allPlaces: (count: number) => `All ${count} places`,
  allPlacesShort: (count: number) => `All ${count}`,
  placeSearch: 'Search for a place',
  placeSearchClear: 'Clear the search',
  placeNone: 'No place by that name. Try part of the name.',
  colPlace: 'Place',
  colAhead: 'Next 12 hours',
  colPeople: 'People',
  colNow: 'Now',
  pageOf: (page: number, pages: number, count: number) => `Page ${page} of ${pages} · ${count} places`,
  // A list that fits on one page says only how many it holds.
  placeCount: (count: number) => (count === 1 ? '1 place' : `${count} places`),
  pagePrevious: 'Previous',
  pageNext: 'Next',
  // Each screen's foot explains that screen's own figures.
  aboutTrains: 'Train figures are Seoul Metro’s usual levels for each half hour on Lines 1 to 8, not a live count.',
  // Two sentences: where the figures come from, and what a crowd level is measured against.
  aboutPlaces: 'Place figures are the city’s estimates from mobile phone data. A crowd level compares a place with its own last four weeks.',
  dayKinds: { weekday: 'weekday', saturday: 'Saturday', sunday: 'Sunday' } as Record<string, string>,
  // Two sentences, kept apart: on a phone each takes its own line.
  usualNote: (from: string, to: string, day: string) => [`Usual for ${from} to ${to} on a ${day}.`, 'Not a live reading.'],
  trainChart: (direction: string) => `How full the trains are through the day, ${direction}`,

  howCode: 'See the code on GitHub',
}

type Strings = typeof en

const ko: Strings = {
  // The name is set in a face that index.css loads for these five letters only. Change one and list it there.
  title: '서울 혼잡도',
  language: '언어',
  loadFailedTitle: '데이터를 불러오지 못했습니다',
  loadFailedBody: '인터넷 연결을 확인한 뒤 페이지를 새로고침해 주세요.',

  themeDark: '다크 모드',

  headlineCrowded: [(place) => `${place}, 지금 매우 혼잡합니다.`, (place) => `${place}, 발 디딜 틈이 없습니다.`],
  headlineCount: (count) => `지금 ${count}곳이 매우 혼잡합니다.`,
  headlineQuiet: ['지금 서울은 한산합니다.'],
  headlineNight: ['서울은 잠들었습니다.'],
  headlineOthers: (count) => `다른 ${count}곳도 혼잡합니다.`,
  headlineNowhere: '혼잡한 곳이 없습니다.',
  headlineCrowdedStale: (place) => `${place}, 혼잡했습니다.`,
  headlineCountStale: (count) => `${count}곳이 혼잡했습니다.`,
  headlineOthersStale: (count) => `다른 ${count}곳도 혼잡했습니다.`,
  headlineNowhereStale: '혼잡한 곳이 없었습니다.',

  range: (min, max) => `${min}~${max}명`,

  // The city's own labels say 붐빔. The site says 혼잡 throughout, for trains and places alike.
  levels: { 붐빔: '혼잡', '약간 붐빔': '약간 혼잡', 보통: '보통', 여유: '여유' },

  panelNow: (range) => range,
  panelHeadline: ['지금 여유롭습니다.', '지금 보통입니다.', '지금 약간 혼잡합니다.', '지금 혼잡합니다.'],
  panelHeadlineStale: ['마지막 기록에서는 여유로웠습니다.', '마지막 기록에서는 보통이었습니다.', '마지막 기록에서는 약간 혼잡했습니다.', '마지막 기록에서는 혼잡했습니다.'],
  usuallyLevel: (level) => `평소 ${level}`,
  close: '닫기',
  weekTitle: '요일·시간대별 인구',
  weekNow: (time) => `지금 · ${time}`,
  weekBusiest: (day, time) => `${day} ${time}경 가장 혼잡합니다.`,
  cellEmpty: (time) => `${time}: 아직 기록 없음`,
  noReading: '아직 기록 없음',
  aboutPeople: (people) => `약 ${people}명`,
  cellPeople: (time, people) => `${time}: 약 ${people}명`,
  cellLevel: (time, level, people) => `${time}: 평소 ${level}, 약 ${people}명`,
  days: ['월', '화', '수', '목', '금', '토', '일'],
  daysLong: ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'],

  hour: (h) => `${String(h).padStart(2, '0')}:00`,

  forecastTitle: '앞으로 12시간',
  forecastColumn: (hour, level, range) => `${hour}: ${level}, ${range}`,

  copyLink: '이 장소의 링크 복사',
  linkCopied: '링크를 복사했습니다',
  linkCopyFailed: '링크를 복사하지 못했습니다. 주소창에서 직접 복사해 주세요.',

  nearDenied: '이 사이트의 위치 접근이 차단되어 있습니다. 브라우저에서 허용한 뒤 다시 시도해 주세요.',
  nearFailed: '현재 위치를 찾지 못했습니다. 역 이름으로 검색해 주세요.',
  nearFar: '서울 밖에 계십니다. 역 이름으로 검색해 주세요.',

  loading: '최신 정보를 불러오는 중',
  readingFresh: (time, minutes) => `서울 ${time} 기록, ${minutes < 1 ? '방금' : `${minutes}분 전`}`,
  readingStale: (time, hours) => `마지막 기록 서울 ${time}, ${hours < 48 ? `${hours}시간 전` : `${Math.round(hours / 24)}일 전`}`,

  routeToward: (station) => `${station} 방면`,
  routeLoop: (station) => `응암순환, ${station} 방면`,
  noFigures: (lines) => `이 역의 ${lines.join(', ')}은 서울교통공사 혼잡도 자료가 없습니다.`,
  routeInner: '내선순환',
  routeOuter: '외선순환',

  trainsBar: (time, verdict) => `${time}: ${verdict}`,

  navTrains: '열차',
  navPlaces: '장소',
  navLabel: '화면',
  pickTitle: ['지금 지옥철 시간일까요?', '내 열차는 얼마나 혼잡할까요?'],
  pickHint: '역을 검색해서 확인해 보세요.',
  pickSearch: '역 이름 검색',
  pickNearest: '가장 가까운 역 찾기',
  pickNone: '1~8호선 중에 해당 이름의 역이 없습니다.',
  pickBusy: '혼잡한 역부터 보기',
  pickBack: (station) => `${station} 다시 보기`,
  changeStation: '역 바꾸기',
  verdicts: ['앉아서 갈 수 있음', '좌석은 없지만 여유', '혼잡', '지옥철'],
  verdictHeadline: (band) =>
    band === null ? '지금은 열차가 없습니다.' : ['지금은 앉아서 갈 수 있습니다.', '서서 가지만 여유롭습니다.', '지금 혼잡합니다.', '지금은 지옥철 시간입니다.'][band],
  boardLabel: '이 역',
  city: '서울',
  cityOther: 'Seoul',
  stopLabel: (line, stop) => `${line}, ${stop}`,
  trainNone: '이 시간대에는 열차가 없습니다',
  ahead: {
    eases: (time) => `${time}경부터 여유로워집니다.`,
    crowds: (time) => `${time}경부터 혼잡해집니다.`,
    staysCrowded: '막차 시간대까지 혼잡합니다.',
    staysClear: '오늘은 더 혼잡하지 않습니다.',
  },
  usualWords: [
    '이 시간대 평소보다 훨씬 한산함',
    '이 시간대 평소보다 한산함',
    '이 시간대 평소와 비슷함',
    '이 시간대 평소보다 조금 혼잡함',
    '이 시간대 평소보다 혼잡함',
    '이 시간대 평소보다 훨씬 혼잡함',
  ],
  listCrowded: '가장 혼잡한 곳',
  listCrowdedNote: '각 장소의 평소와 비교한 것입니다.',
  listPeople: '사람이 가장 많은 곳',
  listPeopleNote: '혼잡 여부와 관계없이 전체 인원 기준입니다.',
  allPlaces: (count) => `전체 ${count}곳`,
  allPlacesShort: (count) => `전체 ${count}곳`,
  placeSearch: '장소 검색',
  placeSearchClear: '검색어 지우기',
  placeNone: '해당 이름의 장소가 없습니다. 이름의 일부만 입력해 보세요.',
  colPlace: '장소',
  colAhead: '앞으로 12시간',
  colPeople: '인구',
  colNow: '현재',
  pageOf: (page, pages, count) => `${pages}페이지 중 ${page}페이지 · ${count}곳`,
  placeCount: (count) => `${count}곳`,
  pagePrevious: '이전',
  pageNext: '다음',
  aboutTrains: '열차 혼잡도는 서울교통공사의 1~8호선 30분 단위 평소 수치이며 실시간이 아닙니다.',
  aboutPlaces: '장소 혼잡도는 서울시가 통신 데이터로 추정한 값입니다. 혼잡도 단계는 그 장소의 최근 4주와 비교한 것입니다.',
  dayKinds: { weekday: '평일', saturday: '토요일', sunday: '일요일' },
  usualNote: (from, to, day) => [`평소 ${day} ${from}~${to} 수치입니다.`, '실시간 정보가 아닙니다.'],
  trainChart: (direction) => `하루 동안의 열차 혼잡도, ${direction}`,

  howCode: 'GitHub에서 코드 보기',
}

export const STRINGS: Record<Lang, Strings> = { en, ko }

type LanguageValue = { lang: Lang; setLang: (lang: Lang) => void; s: Strings }

export const LanguageContext = createContext<LanguageValue>({ lang: 'en', setLang: () => {}, s: en })

export const useLanguage = () => useContext(LanguageContext)

const formatters: Record<Lang, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-GB'),
  ko: new Intl.NumberFormat('ko-KR'),
}

const formatNumber = (lang: Lang, value: number) => formatters[lang].format(value)

/** People rounded to the nearest hundred, since the source figures are estimates. */
export const formatPeople = (lang: Lang, value: number) => formatNumber(lang, Math.round(value / 100) * 100)

/** The city's estimated range, for example "12,000 to 14,000". */
export const formatRange = (lang: Lang, range: { min: number; max: number }) =>
  STRINGS[lang].range(formatNumber(lang, range.min), formatNumber(lang, range.max))
