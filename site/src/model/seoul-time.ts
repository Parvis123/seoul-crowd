// Everything on the site runs on Seoul's clock, whatever time zone the reader is in.

const FORMAT = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })

// The weekday names en-GB gives, Monday first like the collector's files.
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export type SeoulTime = {
  /** Monday is 0, Sunday is 6. */
  day: number
  /** 0 to 23. */
  hour: number
  minute: number
  /** "HH:MM". */
  clock: string
}

const two = (value: number) => String(value).padStart(2, '0')

/** A moment as Seoul's clock shows it. With no moment, now. */
export function seoulTime(moment: Date | number = Date.now()): SeoulTime {
  const parts = Object.fromEntries(FORMAT.formatToParts(moment).map((part) => [part.type, part.value]))
  const hour = Number(parts.hour) % 24 // some browsers write midnight as 24
  const minute = Number(parts.minute)
  return { day: WEEKDAYS.indexOf(parts.weekday), hour, minute, clock: `${two(hour)}:${two(minute)}` }
}
