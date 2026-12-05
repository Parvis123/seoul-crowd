import { Link2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { useLanguage } from '@/lib/i18n'

/** The button at the top of a side panel that copies a link to it. */
export function PanelActions() {
  const { s } = useLanguage()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success(s.linkCopied)
    } catch {
      toast.error(s.linkCopyFailed)
    }
  }
  return (
    <Button variant="ghost" size="icon" onClick={copy} aria-label={s.copyLink} title={s.copyLink} className="size-11">
      <Link2 className="size-5" />
    </Button>
  )
}
