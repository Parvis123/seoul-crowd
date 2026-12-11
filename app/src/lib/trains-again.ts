// Pressing Trains on the switch while already on Trains goes back to the reader's own station, the way
// a tab bar does. The switch says so here, and the Trains screen listens.

const listeners = new Set<() => void>()

/** Listens for Trains being pressed while it is already showing. Returns the way to stop listening. */
export function onTrainsAgain(listener: () => void): () => void {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Says that Trains was pressed while it was already showing. */
export function trainsAgain() {
  for (const listener of listeners) listener()
}
