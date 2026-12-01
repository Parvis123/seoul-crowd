import { createContext, useContext } from 'react'

export type Lang = 'en' | 'ko'

const en = {
  title: 'Seoul crowd',
  language: 'Language',
  loadFailedTitle: "The readings didn't load",
  loadFailedBody: 'Check your connection, then reload the page.',

  themeChoose: 'Choose light or dark mode',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeSystem: 'System',

  asOf: (time: string) => `${time} in Seoul`,
  headlineCrowded: (count: number) =>
    count === 1 ? '1 place in Seoul is crowded right now.' : `${count} places in Seoul are crowded right now.`,
  headlineNearly: (count: number) =>
    count === 1
      ? 'Nowhere in Seoul is crowded, but 1 place is slightly crowded.'
      : `Nowhere in Seoul is crowded, but ${count} places are slightly crowded.`,
  headlineNone: 'Nowhere in Seoul is crowded right now.',
  levelStripLabel: (parts: string[]) => `Places by crowd level: ${parts.join(', ')}`,
  levelCount: (count: number, level: string) => `${count} ${level.toLowerCase()}`,

  range: (min: string, max: string) => `${min} to ${max}`,

  levels: { 붐빔: 'Crowded', '약간 붐빔': 'Slightly crowded', 보통: 'About normal', 여유: 'Relaxed' } as Record<string, string>,

  panelNow: (range: string) => `About ${range} people`,
  weekTitle: 'The week here',
  cellEmpty: (time: string) => `${time}: no reading yet`,
  noReading: 'No reading yet',
  aboutPeople: (people: string) => `About ${people} people`,
  cellPeople: (time: string, people: string) => `${time}: about ${people} people`,
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  daysLong: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],

  hour: (h: number) => `${String(h).padStart(2, '0')}:00`,

  forecastTitle: 'The next 12 hours',
  forecastColumn: (hour: string, level: string, range: string) => `${hour}: ${level}, ${range} people`,

  copyLink: 'Copy a link to this',
  linkCopied: 'Link copied',
  linkCopyFailed: 'Could not copy the link. Copy it from the address bar instead.',

  nearDenied: 'Location is blocked for this site. Allow it in the browser to use this.',
  nearFailed: 'Could not find where you are.',
  nearFar: 'You are outside Seoul, so there is nothing nearby to show.',

  loading: 'Loading the latest readings',
  live: 'Live',
  updatedAgo: (minutes: number) => (minutes < 1 ? 'updated just now' : `updated ${minutes} min ago`),
  updatedLongAgo: (hours: number) => `last reading ${hours} h ago`,

  routeToward: (station: string) => `toward ${station}`,
  routeInner: 'inner loop, clockwise',
  routeOuter: 'outer loop, anticlockwise',

  trainsBar: (time: string, percent: number) => `${time}: ${percent}% full`,

  navTrains: 'Trains',
  navPlaces: 'Places',
  navLabel: 'Screen',
  pickTitle: 'Is it hell train time?',
  pickHint: 'Choose your station to find out. Lines 1 to 8.',
  pickSearch: 'Your station',
  pickNearest: 'Use the nearest station',
  pickBusy: 'Or start with a busy one',
  verdicts: ['You’ll get a seat', 'Standing, with room', 'Crowded', 'Hell train'],
  verdictHeadline: (band: number | null, station: string) =>
    band === null
      ? `No trains at ${station} right now.`
      : [`You’ll get a seat at ${station}.`, `${station} is fine right now.`, `${station} is crowded right now.`, `Hell train time at ${station}.`][band],
  trainNone: 'No trains in this half hour',
  easesAt: (time: string) => `Eases around ${time}.`,
  worstAt: (time: string) => `Busiest around ${time}.`,
  usualWords: ['Much quieter than usual', 'Quieter than usual', 'About as busy as usual', 'A little busier than usual', 'Busier than usual', 'Much busier than usual'],
  showAllPlaces: (count: number) => `Show all ${count} places`,
  aboutTitle: 'About this site',
  about: [
    'Train figures are Seoul Metro’s averages for each half hour on Lines 1 to 8. They show a usual day, not this moment.',
    'Place figures are the city’s live estimates from mobile phone data, collected every 20 minutes.',
    'A script on GitHub collects everything on a schedule. There is no server.',
  ],
  dayKinds: { weekday: 'weekday', saturday: 'Saturday', sunday: 'Sunday' } as Record<string, string>,
  usualNote: (time: string, day: string) => `${time} on a usual ${day}. Not a live reading.`,
  trainChart: (direction: string) => `How full the trains are through the day, ${direction}`,

  howCode: 'See the code on GitHub',
}

export type Strings = typeof en

const ko: Strings = {
  title: '서울 혼잡도',
  language: '언어',
  loadFailedTitle: '데이터를 불러오지 못했습니다',
  loadFailedBody: '인터넷 연결을 확인한 뒤 페이지를 새로고침해 주세요.',

  themeChoose: '화면 모드 선택',
  themeLight: '라이트',
  themeDark: '다크',
  themeSystem: '시스템',

  asOf: (time) => `서울 ${time} 기준`,
  headlineCrowded: (count) => `지금 서울 ${count}곳이 붐빕니다.`,
  headlineNearly: (count) => `붐비는 곳은 없지만 ${count}곳이 약간 붐빕니다.`,
  headlineNone: '지금 서울에 붐비는 곳은 없습니다.',
  levelStripLabel: (parts) => `혼잡도별 장소 수: ${parts.join(', ')}`,
  levelCount: (count, level) => `${level} ${count}곳`,

  range: (min, max) => `${min}~${max}명`,

  levels: { 붐빔: '붐빔', '약간 붐빔': '약간 붐빔', 보통: '보통', 여유: '여유' },

  panelNow: (range) => `약 ${range}`,
  weekTitle: '요일·시간대별 인구',
  cellEmpty: (time) => `${time}: 아직 기록 없음`,
  noReading: '아직 기록 없음',
  aboutPeople: (people) => `약 ${people}명`,
  cellPeople: (time, people) => `${time}: 약 ${people}명`,
  days: ['월', '화', '수', '목', '금', '토', '일'],
  daysLong: ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'],

  hour: (h) => `${String(h).padStart(2, '0')}:00`,

  forecastTitle: '앞으로 12시간',
  forecastColumn: (hour, level, range) => `${hour}: ${level}, ${range}`,

  copyLink: '이 화면의 링크 복사',
  linkCopied: '링크를 복사했습니다',
  linkCopyFailed: '링크를 복사하지 못했습니다. 주소창에서 직접 복사해 주세요.',

  nearDenied: '이 사이트의 위치 접근이 차단되어 있습니다. 브라우저에서 허용해 주세요.',
  nearFailed: '현재 위치를 찾지 못했습니다.',
  nearFar: '서울 밖에 계셔서 주변에 표시할 곳이 없습니다.',

  loading: '최신 정보를 불러오는 중',
  live: '실시간',
  updatedAgo: (minutes) => (minutes < 1 ? '방금 업데이트' : `${minutes}분 전 업데이트`),
  updatedLongAgo: (hours) => `마지막 기록 ${hours}시간 전`,

  routeToward: (station) => `${station} 방면`,
  routeInner: '내선순환',
  routeOuter: '외선순환',

  trainsBar: (time, percent) => `${time}: 혼잡도 ${percent}%`,

  navTrains: '열차',
  navPlaces: '장소',
  navLabel: '화면',
  pickTitle: '지금 지옥철 시간일까요?',
  pickHint: '역을 선택하면 알 수 있습니다. 1~8호선.',
  pickSearch: '내 역',
  pickNearest: '가장 가까운 역 사용',
  pickBusy: '또는 붐비는 역부터 보기',
  verdicts: ['앉아서 갈 수 있음', '서서 가지만 여유', '혼잡', '지옥철'],
  verdictHeadline: (band, station) =>
    band === null
      ? `${station}, 지금은 열차가 없습니다.`
      : [`${station}, 지금은 앉아서 갈 수 있습니다.`, `${station}, 지금은 괜찮습니다.`, `${station}, 지금 혼잡합니다.`, `${station}, 지금은 지옥철 시간입니다.`][band],
  trainNone: '이 시간대에는 열차가 없습니다',
  easesAt: (time) => `${time}경부터 여유로워집니다.`,
  worstAt: (time) => `${time}경 가장 붐빕니다.`,
  usualWords: ['평소보다 훨씬 한산함', '평소보다 한산함', '평소와 비슷함', '평소보다 조금 붐빔', '평소보다 붐빔', '평소보다 훨씬 붐빔'],
  showAllPlaces: (count) => `${count}곳 모두 보기`,
  aboutTitle: '이 사이트에 대하여',
  about: [
    '열차 혼잡도는 서울교통공사의 1~8호선 30분 단위 평균값입니다. 평소의 모습이며 실시간 정보가 아닙니다.',
    '장소 혼잡도는 서울시가 통신 데이터로 추정한 실시간 값이며 20분마다 수집합니다.',
    '모든 데이터는 GitHub에서 정해진 시간에 실행되는 스크립트가 수집합니다. 서버는 없습니다.',
  ],
  dayKinds: { weekday: '평일', saturday: '토요일', sunday: '일요일' },
  usualNote: (time, day) => `평소 ${day} ${time} 기준입니다. 실시간 정보가 아닙니다.`,
  trainChart: (direction) => `하루 동안의 열차 혼잡도, ${direction}`,

  howCode: 'GitHub에서 코드 보기',
}

export const STRINGS: Record<Lang, Strings> = { en, ko }

export type LanguageValue = { lang: Lang; setLang: (lang: Lang) => void; s: Strings }

export const LanguageContext = createContext<LanguageValue>({ lang: 'en', setLang: () => {}, s: en })

export const useLanguage = () => useContext(LanguageContext)

const formatters: Record<Lang, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-GB'),
  ko: new Intl.NumberFormat('ko-KR'),
}

export const formatNumber = (lang: Lang, value: number) => formatters[lang].format(value)

const compact: Record<Lang, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 }),
  ko: new Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 }),
}

/** A short form for chart axes: "12K" or "1.2만". */
export const formatCompact = (lang: Lang, value: number) => compact[lang].format(value)

/** People rounded to the nearest hundred, since the source figures are estimates. */
export const formatPeople = (lang: Lang, value: number) => formatNumber(lang, Math.round(value / 100) * 100)

/** The city's estimated range, for example "12,000 to 14,000". */
export const formatRange = (lang: Lang, range: { min: number; max: number }) =>
  STRINGS[lang].range(formatNumber(lang, range.min), formatNumber(lang, range.max))

const LOCALE: Record<Lang, string> = { en: 'en-GB', ko: 'ko-KR' }

/** "2026-10" as "October 2026" or "2026년 10월". Pass `short` for an axis label such as "Oct". */
export function formatMonth(lang: Lang, month: string, short = false) {
  const [y, m] = month.split('-').map(Number)
  const options: Intl.DateTimeFormatOptions = short ? { month: 'short' } : { month: 'long', year: 'numeric' }
  return new Intl.DateTimeFormat(LOCALE[lang], { ...options, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)))
}

/** "2026-09-30" as "30 September 2026" or "2026년 9월 30일". */
export function formatDate(lang: Lang, day: string) {
  const [y, m, d] = day.split('-').map(Number)
  return new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** "2026-09-25" as "25 September" or "9월 25일". */
export function formatDay(lang: Lang, day: string) {
  const [y, m, d] = day.split('-').map(Number)
  return new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  )
}
