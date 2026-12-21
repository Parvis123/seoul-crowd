export type Shop = 'App Store' | 'Google Play'

const BOTH: readonly Shop[] = ['App Store', 'Google Play']

/**
 * The shops worth showing to this device, told from the browser's own description of itself.
 * An iPhone is shown Apple's, an Android phone Google's, and anything else both, since a person
 * at a desk may own either. An iPad says it is a Mac, and is shown both: the app is for iPhone.
 */
export function shopsFor(userAgent: string): readonly Shop[] {
  if (/iPhone|iPod/.test(userAgent)) return ['App Store']
  if (/Android/.test(userAgent)) return ['Google Play']
  return BOTH
}
