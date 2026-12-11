import Storage from 'expo-sqlite/kv-store'

// What the app remembers on the phone: the reader's station, their language, and the last figures it loaded.
// Reads are immediate, not awaited, so the app can open straight on the saved station.
// Neither call ever throws. A phone that cannot store simply forgets.
export const storage = {
  get(key: string): string | null {
    try {
      return Storage.getItemSync(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string): void {
    try {
      Storage.setItemSync(key, value)
    } catch {
      // nothing to do: the value lasts for this visit only
    }
  },
}
