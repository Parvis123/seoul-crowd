import { useEffect } from 'react'

import { useLanguage } from '@/lib/i18n'

/** Names what is open in the browser tab, which is also what a bookmark or shared link is called. */
export function useTitle(name: string | null | undefined) {
  const { s } = useLanguage()
  useEffect(() => {
    document.title = name ? `${name} · ${s.title}` : s.title
  }, [name, s])
}
