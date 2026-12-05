/** After this long without a new reading, the site stops saying "right now" and gives the gap in hours. */
export const STALE_MINUTES = 60

/** Whole minutes since a reading was taken. */
export const minutesSince = (readAt: Date, now: number) => Math.max(0, Math.floor((now - readAt.getTime()) / 60_000))

/** Whether a reading is too old to speak of in the present tense. No reading at all is not stale: there is nothing to date. */
export const isStale = (readAt: Date | null, now: number) => readAt !== null && minutesSince(readAt, now) >= STALE_MINUTES
