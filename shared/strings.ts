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
  // The app's own: a phone has no page to reload, and the screen is pulled down to try again.
  appLoadFailedBody: 'Check your connection, then pull down to try again.',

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


  levels: { 붐빔: 'Crowded', '약간 붐빔': 'Slightly crowded', 보통: 'Normal', 여유: 'Relaxed' } as Record<string, string>,

  // The city gives a range, which is already an estimate, so it needs no "about".
  // The place panel's headline, by crowd level, relaxed first.
  panelHeadline: ['Relaxed right now.', 'Normal right now.', 'Slightly crowded right now.', 'Crowded right now.'],
  // The app's own: the level alone, with no full stop, as a sign would have it. The reading can be most of an hour old, and the line under it gives its time.
  appPanelHeadline: ['Relaxed', 'Normal', 'Slightly crowded', 'Crowded'],
  // Past tense, as the Places headline is. The reading-time line under it says which reading.
  panelHeadlineStale: ['Was relaxed.', 'Was normal.', 'Was slightly crowded.', 'Was crowded.'],
  usuallyLevel: (level: string) => `Usually ${level.toLowerCase()}`,
  close: 'Close',
  // The grid is each hour's average over the weeks on record, not this week.
  weekTitle: 'A usual week here',
  // The readout, while it shows the hour it is now.
  weekNow: (time: string) => `Now · ${time}`,
  weekHint: 'Tap or slide along the week to see other times.',
  forecastKey: 'Height is the number of people. Colour is the crowd level.',
  weekBusiest: (day: string, time: string) => `Busiest on ${day}s around ${time}.`,
  cellEmpty: (time: string) => `${time}: no reading yet`,
  noReading: 'No reading yet',
  aboutPeople: (people: string) => `About ${people} people`,
  // The week grid's figures are averages over the weeks on record, so they say "usually". A list row's figure is the latest reading, so it does not.
  usuallyPeople: (people: string) => `Usually about ${people} people`,
  cellPeople: (time: string, people: string) => `${time}: usually about ${people} people`,
  cellLevel: (time: string, level: string, people: string) => `${time}: usually ${level.toLowerCase()}, about ${people} people`,
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  daysLong: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],

  hour: (h: number) => `${String(h).padStart(2, '0')}:00`,

  forecastTitle: 'The next 12 hours',
  // The forecast in a sentence, so that its colours are not the only thing saying it: the highest level the city expects ahead and the hours it holds.
  // By crowd level, relaxed first.
  forecastSpan: (rank: number, from: string, to: string) => `${['Relaxed', 'Normal', 'Slightly crowded', 'Crowded'][rank]} from ${from} to ${to}.`,
  forecastThroughout: (rank: number) => `${['Relaxed', 'Normal', 'Slightly crowded', 'Crowded'][rank]} for the next 12 hours.`,
  forecastColumn: (hour: string, level: string, people: string) => `${hour}: ${level}, about ${people} people`,

  copyLink: 'Copy a link to this place',
  // The app's own: its link button opens the phone's share sheet.
  sharePlace: 'Share this place',
  linkCopied: 'Link copied',
  linkCopyFailed: 'Could not copy the link. Copy it from the address bar instead.',

  nearDenied: 'Location is blocked for this site. Allow it in the browser, then try again.',
  // The app's own, each said in the phone's alert: what happened as its title, what to do as its message.
  // A reader who refused location is sent to Settings, not to a browser.
  appNearDenied: ['Location is off', 'Turn it on for Seoul crowd in Settings.'] as [string, string],
  appNearFailed: ['Can’t find your location', 'Search for a station instead.'] as [string, string],
  appNearFar: ['No stations nearby', 'Only Lines 1 to 8 have figures. Search for a station instead.'] as [string, string],
  locationWhy: 'Your location is used once, to find your nearest station. It stays on your phone.',
  nearFailed: 'Could not find where you are. Search for your station instead.',
  nearFar: 'No station on Lines 1 to 8 is near you. Search for one instead.',

  loading: 'Loading the figures',
  // When the city took the readings, and how long ago. Past an hour it is the last reading, and past two days its age is in days.
  readingFresh: (time: string, minutes: number) =>
    `Reading from ${time} Seoul time, ${minutes < 1 ? 'just now' : minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`}`,
  readingStale: (time: string, hours: number) =>
    `Last reading ${time} Seoul time, ${hours < 48 ? (hours === 1 ? '1 hour ago' : `${hours} hours ago`) : `${Math.round(hours / 24)} days ago`}`,

  routeToward: (station: string) => `toward ${station}`,
  // The app's key for a branch that leaves a station, beside the key for the line itself. The second is what VoiceOver says.
  branchKey: 'Branch',
  branchLabel: (line: string, station: string) => `${line} branch, toward ${station}`,
  // Line 6 ends in a one-way loop, and at Eungam one platform's trains set out round it.
  routeLoop: (station: string) => `round the loop, toward ${station}`,
  noFigures: (lines: string[]) => `Seoul Metro has no figures for ${lines.join(' or ')} at this station.`,
  routeInner: 'inner loop, clockwise',
  routeOuter: 'outer loop, anticlockwise',

  trainsBar: (time: string, verdict: string) => `${time}: ${verdict}`,

  navTrains: 'Trains',
  navPlaces: 'Places',
  navLabel: 'Screen',
  pickSearch: 'Search for a station',
  pickNearest: 'Find my nearest station',
  pickNone: 'No stations found. Only Lines 1 to 8 have figures.',
  pickFound: (count: number) => (count === 1 ? '1 station' : `${count} stations`),
  verdicts: ['You’ll get a seat', 'Standing, with room', 'Crowded', 'Hell train'],
  // The name board above the headline says which station, so the headline does not.
  // The figures are what is usual for the half hour, so no band says "right now". Only the timetable's "no trains" does.
  verdictHeadline: (band: number | null) =>
    band === null ? 'No trains right now.' : ['You’ll get a seat.', 'You’ll stand, with room.', 'Crowded at this hour.', 'Hell train time.'][band],
  // The name board, for a screen reader: what the board is, and the ring that holds a line's stop number.
  boardLabel: 'This station',
  // The Places board: the city's name, and its name in the other language beneath.
  city: 'Seoul',
  cityOther: '서울',
  stopLabel: (line: string, stop: string) => `${line}, stop ${stop}`,
  trainNone: 'No trains',
  // What comes next today for the trains one way: see `Ahead` in the crowding model.
  ahead: {
    eases: (time: string) => `Eases around ${time}.`,
    crowds: (time: string) => `Gets crowded around ${time}.`,
    staysCrowded: 'Crowded until the last train.',
    staysClear: 'Not crowded for the rest of the day.',
  },
  // Against the place's usual for this hour. The crowd level beside it is against its last four weeks, so the two can differ.
  // These count people, and say so, to keep them apart from the level.
  usualWords: [
    'Far fewer people than usual for this hour',
    'Fewer people than usual for this hour',
    'About as many people as usual for this hour',
    'A few more people than usual for this hour',
    'More people than usual for this hour',
    'Far more people than usual for this hour',
  ],
  // The two short lists on Places. The sentence under each title says what its list is ranked by, since the two titles sound alike.
  listCrowded: 'Most crowded',
  listCrowdedNote: 'Each place against its own last four weeks.',
  listPeople: 'Most people',
  listPeopleNote: 'By number of people, crowded or not.',
  allPlaces: (count: number) => `All ${count} places`,
  allPlacesShort: (count: number) => `All ${count}`,
  placeSearch: 'Search for a place',
  placeSearchClear: 'Clear the search',
  placeNone: 'No places found. Try part of the name.',
  colPlace: 'Place',
  colAhead: 'Next 12 hours',
  colPeople: 'People',
  colNow: 'Level',
  pageOf: (page: number, pages: number, count: number) => `Page ${page} of ${pages} · ${count} places`,
  // A list that fits on one page says only how many it holds.
  placeCount: (count: number) => (count === 1 ? '1 place' : `${count} places`),
  pagePrevious: 'Previous',
  pageNext: 'Next',
  // Each screen's foot explains that screen's own figures.
  aboutTrains: 'Train figures are Seoul Metro’s usual levels for each half hour, on Lines 1 to 8. They are not live.',
  // The app's own: the same sentence without "They are not live." Michael found the caveat made the app feel like a gimmick; "usual" already says it.
  appAboutTrains: 'Train figures are Seoul Metro’s usual levels for each half hour, on Lines 1 to 8.',
  // Two sentences: where the figures come from, and what a crowd level is measured against.
  aboutPlaces: 'Place figures are the city’s estimates from mobile phone data. A crowd level compares a place with its own last four weeks.',
  dayKinds: { weekday: 'weekday', saturday: 'Saturday', sunday: 'Sunday' } as Record<string, string>,
  // Two sentences, kept apart: on a phone each takes its own line.
  usualNote: (from: string, to: string, day: string) => [`Usual for ${from} to ${to} on a ${day}.`, 'Not a live reading.'],
  trainChart: (direction: string) => `How full the trains are through the day, ${direction}`,
  // A half hour read off a plate's chart in the app: its time and how full its trains are.
  chartAt: (time: string, words: string) => `${time} · ${words}`,
  // Said once, above the plates in the app, so no plate has to repeat it.
  chartHint: 'Slide along the bars to see other times.',

  howCode: 'See the code on GitHub',
  getApp: 'Get the app',
  storeSoon: 'Soon',
}

export type Strings = typeof en

const ko: Strings = {
  // The name is set in a face that index.css loads for these five letters only. Change one and list it there.
  title: '서울 혼잡도',
  language: '언어',
  loadFailedTitle: '데이터를 불러오지 못했습니다',
  loadFailedBody: '인터넷 연결을 확인한 뒤 페이지를 새로고침해 주세요.',
  appLoadFailedBody: '인터넷 연결을 확인한 뒤 화면을 아래로 당겨 다시 시도해 주세요.',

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


  // The city's own labels say 붐빔. The site says 혼잡 throughout, for trains and places alike.
  levels: { 붐빔: '혼잡', '약간 붐빔': '약간 혼잡', 보통: '보통', 여유: '여유' },

  panelHeadline: ['지금 여유롭습니다.', '지금 보통입니다.', '지금 약간 혼잡합니다.', '지금 혼잡합니다.'],
  appPanelHeadline: ['여유롭습니다', '보통입니다', '약간 혼잡합니다', '혼잡합니다'],
  panelHeadlineStale: ['여유로웠습니다.', '보통이었습니다.', '약간 혼잡했습니다.', '혼잡했습니다.'],
  usuallyLevel: (level) => `평소 ${level}`,
  close: '닫기',
  weekTitle: '이곳의 평소 일주일',
  weekNow: (time) => `지금 · ${time}`,
  weekHint: '한 주를 누르거나 밀면 다른 시간을 볼 수 있습니다.',
  forecastKey: '높이는 사람 수입니다. 색은 혼잡도입니다.',
  weekBusiest: (day, time) => `${day} ${time}경 사람이 가장 많습니다.`,
  cellEmpty: (time) => `${time}: 아직 기록 없음`,
  noReading: '아직 기록 없음',
  aboutPeople: (people) => `약 ${people}명`,
  usuallyPeople: (people) => `평소 약 ${people}명`,
  cellPeople: (time, people) => `${time}: 평소 약 ${people}명`,
  cellLevel: (time, level, people) => `${time}: 평소 ${level}, 약 ${people}명`,
  days: ['월', '화', '수', '목', '금', '토', '일'],
  daysLong: ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'],

  hour: (h) => `${String(h).padStart(2, '0')}:00`,

  forecastTitle: '앞으로 12시간',
  forecastSpan: (rank, from, to) => `${from}부터 ${to}까지 ${['여유롭습니다', '보통입니다', '약간 혼잡합니다', '혼잡합니다'][rank]}.`,
  forecastThroughout: (rank) => `앞으로 12시간 동안 ${['여유롭습니다', '보통입니다', '약간 혼잡합니다', '혼잡합니다'][rank]}.`,
  forecastColumn: (hour, level, people) => `${hour}: ${level}, 약 ${people}명`,

  copyLink: '이 장소의 링크 복사',
  sharePlace: '이 장소 공유',
  linkCopied: '링크를 복사했습니다',
  linkCopyFailed: '링크를 복사하지 못했습니다. 주소창에서 직접 복사해 주세요.',

  nearDenied: '이 사이트의 위치 접근이 차단되어 있습니다. 브라우저에서 허용한 뒤 다시 시도해 주세요.',
  appNearDenied: ['위치 접근이 꺼져 있습니다', '설정에서 서울 혼잡도의 위치 접근을 허용해 주세요.'],
  appNearFailed: ['현재 위치를 찾지 못했습니다', '역 이름으로 검색해 주세요.'],
  appNearFar: ['가까운 역이 없습니다', '1~8호선만 혼잡도 자료가 있습니다. 역 이름으로 검색해 주세요.'],
  locationWhy: '가장 가까운 역을 찾을 때 한 번만 위치를 사용합니다. 위치는 휴대전화 밖으로 나가지 않습니다.',
  nearFailed: '현재 위치를 찾지 못했습니다. 역 이름으로 검색해 주세요.',
  nearFar: '가까운 1~8호선 역이 없습니다. 역 이름으로 검색해 주세요.',

  loading: '정보를 불러오는 중',
  readingFresh: (time, minutes) => `서울 시간 ${time} 기록, ${minutes < 1 ? '방금' : `${minutes}분 전`}`,
  readingStale: (time, hours) => `마지막 기록 서울 시간 ${time}, ${hours < 48 ? `${hours}시간 전` : `${Math.round(hours / 24)}일 전`}`,

  routeToward: (station) => `${station} 방면`,
  branchKey: '지선',
  branchLabel: (line, station) => `${line} 지선, ${station} 방면`,
  routeLoop: (station) => `응암순환, ${station} 방면`,
  noFigures: (lines) => `이 역의 ${lines.join(', ')}은 서울교통공사 혼잡도 자료가 없습니다.`,
  routeInner: '내선순환',
  routeOuter: '외선순환',

  trainsBar: (time, verdict) => `${time}: ${verdict}`,

  navTrains: '열차',
  navPlaces: '장소',
  navLabel: '화면',
  pickSearch: '역 이름 검색',
  pickNearest: '가장 가까운 역 찾기',
  pickNone: '역을 찾을 수 없습니다. 1~8호선만 혼잡도 자료가 있습니다.',
  pickFound: (count) => `${count}개 역`,
  verdicts: ['앉아서 갈 수 있음', '서서 가지만 여유', '혼잡', '지옥철'],
  verdictHeadline: (band) =>
    band === null ? '지금은 열차가 없습니다.' : ['앉아서 갈 수 있습니다.', '서서 가지만 여유롭습니다.', '이 시간대는 혼잡합니다.', '지옥철 시간입니다.'][band],
  boardLabel: '이 역',
  city: '서울',
  cityOther: 'Seoul',
  stopLabel: (line, stop) => `${line} ${stop}번`,
  trainNone: '열차 없음',
  ahead: {
    eases: (time) => `${time}경부터 여유로워집니다.`,
    crowds: (time) => `${time}경부터 혼잡해집니다.`,
    staysCrowded: '막차 시간대까지 혼잡합니다.',
    staysClear: '오늘은 막차까지 혼잡하지 않습니다.',
  },
  usualWords: [
    '이 시간대 평소보다 사람이 훨씬 적습니다.',
    '이 시간대 평소보다 사람이 적습니다.',
    '이 시간대 평소와 비슷합니다.',
    '이 시간대 평소보다 사람이 조금 많습니다.',
    '이 시간대 평소보다 사람이 많습니다.',
    '이 시간대 평소보다 사람이 훨씬 많습니다.',
  ],
  listCrowded: '가장 혼잡한 곳',
  listCrowdedNote: '각 장소의 최근 4주와 비교한 것입니다.',
  listPeople: '사람이 가장 많은 곳',
  listPeopleNote: '혼잡 여부와 관계없이 전체 인원 기준입니다.',
  allPlaces: (count) => `전체 ${count}곳`,
  allPlacesShort: (count) => `전체 ${count}곳`,
  placeSearch: '장소 검색',
  placeSearchClear: '검색어 지우기',
  placeNone: '장소를 찾을 수 없습니다. 이름의 일부만 입력해 보세요.',
  colPlace: '장소',
  colAhead: '앞으로 12시간',
  colPeople: '인구',
  colNow: '단계',
  pageOf: (page, pages, count) => `${pages}페이지 중 ${page}페이지 · ${count}곳`,
  placeCount: (count) => `${count}곳`,
  pagePrevious: '이전',
  pageNext: '다음',
  aboutTrains: '열차 혼잡도는 서울교통공사의 1~8호선 30분 단위 평소 수치입니다. 실시간 정보가 아닙니다.',
  appAboutTrains: '열차 혼잡도는 서울교통공사의 1~8호선 30분 단위 평소 수치입니다.',
  aboutPlaces: '장소 혼잡도는 서울시가 통신 데이터로 추정한 값입니다. 혼잡도 단계는 그 장소의 최근 4주와 비교한 것입니다.',
  dayKinds: { weekday: '평일', saturday: '토요일', sunday: '일요일' },
  usualNote: (from, to, day) => [`평소 ${day} ${from}~${to} 수치입니다.`, '실시간 정보가 아닙니다.'],
  trainChart: (direction) => `하루 동안의 열차 혼잡도, ${direction}`,
  chartAt: (time, words) => `${time} · ${words}`,
  chartHint: '그래프를 밀면 다른 시간을 볼 수 있습니다.',

  howCode: 'GitHub에서 코드 보기',
  getApp: '앱 받기',
  storeSoon: '출시 예정',
}

export const STRINGS: Record<Lang, Strings> = { en, ko }

const formatters: Record<Lang, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-GB'),
  ko: new Intl.NumberFormat('ko-KR'),
}

export const formatNumber = (lang: Lang, value: number) => formatters[lang].format(value)

/** People rounded to the nearest hundred, since the source figures are estimates. */
export const formatPeople = (lang: Lang, value: number) => formatNumber(lang, Math.round(value / 100) * 100)
