import { FLAGS_DRAWN, FLAG_EMOJI } from '@/lib/flag-emoji'
import type { Lang } from '@/lib/i18n'

/**
 * A language's flag, as the device's own emoji. Nothing at all where the device
 * has no flag emoji, so the letters beside it stand alone instead of gaining a "GB".
 */
export function Flag({ lang }: { lang: Lang }) {
  if (!FLAGS_DRAWN) return null
  return (
    <span aria-hidden="true" className="text-[1.0625rem] leading-none">
      {FLAG_EMOJI[lang]}
    </span>
  )
}
