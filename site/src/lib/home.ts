import { useSyncExternalStore } from 'react'

// The reader's own station, kept in this browser so the site opens on it next time.

const KEY = 'seoul-crowd:station'
const CHANGED = 'home-station-changed'

function read(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null // storage can be blocked; the station then lasts for this visit only
  }
}

function subscribe(notify: () => void) {
  window.addEventListener('storage', notify)
  window.addEventListener(CHANGED, notify)
  return () => {
    window.removeEventListener('storage', notify)
    window.removeEventListener(CHANGED, notify)
  }
}

export function setHomeStation(key: string) {
  try {
    localStorage.setItem(KEY, key)
  } catch {
    // nothing to do: see above
  }
  window.dispatchEvent(new Event(CHANGED))
}

/** The key of the station the reader last chose, or null. */
export const useHomeStation = () => useSyncExternalStore(subscribe, read)
