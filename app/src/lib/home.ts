import { useSyncExternalStore } from 'react'

import { storage } from './storage'

// The reader's own station, kept on the phone so the app opens on it next time.
// The same key as the site uses in a browser.

const KEY = 'seoul-crowd:station'
const listeners = new Set<() => void>()

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => void listeners.delete(notify)
}

// Held here as well as in storage, so a phone that cannot store still keeps the station for this visit.
let current: string | null | undefined

const read = () => (current === undefined ? (current = storage.get(KEY)) : current)

export function setHomeStation(key: string) {
  current = key
  storage.set(KEY, key)
  for (const notify of listeners) notify()
}

/** The key of the station the reader last chose, or null. */
export const useHomeStation = () => useSyncExternalStore(subscribe, read)
