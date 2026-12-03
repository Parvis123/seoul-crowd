import type { Lang } from '@/lib/i18n'

/** The flag emoji that stands beside each language: the United Kingdom's for English, South Korea's for Korean. */
export const FLAG_EMOJI: Record<Lang, string> = { en: '🇬🇧', ko: '🇰🇷' }

/**
 * Whether this device can draw flag emoji. Windows cannot: it has no flags in
 * its emoji and writes a country's two letters, GB or KR, in their place. A
 * flag drawn in black ink still comes out in colour and those letters do not,
 * which is how the two are told apart here.
 */
function drawsFlags(): boolean {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 32
    const pen = canvas.getContext('2d', { willReadFrequently: true })
    if (!pen) return true
    pen.fillStyle = '#000'
    pen.textBaseline = 'top'
    pen.font = '24px sans-serif'
    pen.fillText(FLAG_EMOJI.en, 0, 0)
    const pixels = pen.getImageData(0, 0, 32, 32).data
    for (let at = 0; at < pixels.length; at += 4) {
      const [red, green, blue, ink] = [pixels[at], pixels[at + 1], pixels[at + 2], pixels[at + 3]]
      if (ink > 0 && (Math.abs(red - green) > 32 || Math.abs(green - blue) > 32)) return true
    }
    return false
  } catch {
    // A browser that will not let the page read a canvas is taken at its word that it has flags.
    return true
  }
}

/** Checked once, when the page loads. */
export const FLAGS_DRAWN = drawsFlags()
