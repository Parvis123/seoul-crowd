import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import App from './App.tsx'
import { LanguageProvider } from './components/language-provider'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 2, refetchOnWindowFocus: true } },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
)

// Once the page is up and the browser has a quiet moment, fetch the parts that load on demand,
// so opening Places or a place's panel is instant, and works later with no connection.
const warm = () => {
  void import('./components/places-screen')
  void import('./components/place-sheet')
}
window.addEventListener('load', () => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(warm, { timeout: 5000 })
  else setTimeout(warm, 2000)
})

// The service worker makes the site installable and lets it open offline with the last readings it saw.
// It is left out while developing, where a cache only gets in the way.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
  })
}
