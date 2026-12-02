import { TriangleAlert } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useLanguage } from '@/lib/i18n'

/** What a screen shows when its figures could not be fetched and there is no saved copy. */
export function LoadFailed() {
  const { s } = useLanguage()
  return (
    <Alert variant="destructive" className="mt-10">
      <TriangleAlert />
      <AlertTitle>{s.loadFailedTitle}</AlertTitle>
      <AlertDescription>{s.loadFailedBody}</AlertDescription>
    </Alert>
  )
}
