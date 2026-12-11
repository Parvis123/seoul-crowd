import { DATA_URL } from '@shared/data'

import { storage } from '@/lib/storage'

// The text of each file as it last arrived is kept on the phone, so the app can open with no
// connection and show the last figures it saw. It is the text that is kept, not what is built
// from it, because the built directories cannot be saved as they are.

const keyOf = (file: string) => `data:${file}`

/** The last copy of a file that arrived, read from the phone at once, or undefined if there is none. */
export function keptJson<T>(file: string): T | undefined {
  const text = storage.get(keyOf(file))
  if (text === null) return undefined
  try {
    return JSON.parse(text) as T
  } catch {
    return undefined // a copy cut short counts as no copy
  }
}

// How long a request may go unanswered. On a weak signal, underground, a request can hang for a minute
// before the phone gives up; the reader should see the last figures long before that.
const PATIENCE = 8000

/** One of the collector's files: fresh if it can be fetched in time, else the last copy that was. Fails if there is neither. */
export async function getJson<T>(file: string, signal?: AbortSignal): Promise<T> {
  // The request is called off when the caller calls it off, or when patience runs out.
  const request = new AbortController()
  const callOff = () => request.abort()
  signal?.addEventListener('abort', callOff)
  if (signal?.aborted) callOff()
  const timer = setTimeout(callOff, PATIENCE)
  try {
    const response = await fetch(`${DATA_URL}/${file}`, { cache: 'no-store', signal: request.signal })
    if (!response.ok) throw new Error(`${file} returned ${response.status}`)
    const text = await response.text()
    const value = JSON.parse(text) as T
    storage.set(keyOf(file), text)
    return value
  } catch (error) {
    // A request the caller called off is not a failed one: nothing is wanted in its place.
    if (signal?.aborted) throw error
    const copy = keptJson<T>(file)
    if (copy === undefined) throw error
    return copy
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', callOff)
  }
}
