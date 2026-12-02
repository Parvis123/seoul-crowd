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
    <div className="absolute top-3 right-12 max-sm:top-2 max-sm:right-13">
      <Button variant="ghost" size="icon-sm" onClick={copy} aria-label={s.copyLink} title={s.copyLink} className="max-sm:size-10">
        <Link2 />
      </Button>
    </div>
  )
}
