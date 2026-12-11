import { SITE_URL } from '@shared/data'

/** The website's address for a place, which is what the app shares. */
export const placeLink = (code: string) => `${SITE_URL}?view=places&place=${encodeURIComponent(code)}`
