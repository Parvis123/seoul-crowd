import { QueryClient, focusManager } from '@tanstack/react-query'
import { AppState } from 'react-native'

// One more try, not React Query's three: with no connection the reader should see the kept figures, or the
// words that say there are none, in seconds.
export const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } })

// A browser tells React Query when its tab comes back into view. A phone does not, so the app says
// so itself: coming back to the foreground counts as looking again, and stale figures are fetched afresh.
focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener('change', (state) => setFocused(state === 'active'))
  return () => subscription.remove()
})
