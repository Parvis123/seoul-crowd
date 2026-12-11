import { DATA_URL } from '@shared/data'

import { storage } from '@/lib/storage'

// The text of each file as it last arrived is kept on the phone, so the app can open with no
// connection and show the last figures it saw. It is the text that is kept, not what is built
// from it, because the built directories cannot be saved as they are.

const keyOf = (file: string) => `data:${file}`

function kept<T>(file: string): T | undefined {
  const text = storage.get(keyOf(file))
  if (text === null) return undefined
  try {
    return JSON.parse(text) as T
  } catch {
    return undefined // a copy cut short counts as no copy
  }
}

/** One of the collector's files: fresh if it can be fetched, else the last copy that was. Fails if there is neither. */
export async function getJson<T>(file: string, signal?: AbortSignal): Promise<T> {
  try {
    const response = await fetch(`${DATA_URL}/${file}`, { cache: 'no-store', signal })
    if (!response.ok) throw new Error(`${file} returned ${response.status}`)
    const text = await response.text()
    const value = JSON.parse(text) as T
    storage.set(keyOf(file), text)
    return value
  } catch (error) {
    // A request that was called off is not a failed one: nothing is wanted in its place.
    if (signal?.aborted) throw error
    const copy = kept<T>(file)
    if (copy === undefined) throw error
    return copy
  }
}
