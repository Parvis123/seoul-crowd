import { View } from 'react-native'

import type { Line } from '@shared/model/line'

import { useLanguage } from '@/lib/use-language'
import { FONTS } from '@/theme/fonts'

import { Words } from './words'

/**
 * A line's mark in the operator's own colour: a filled dot holding the line's number. It is read out as
 * the line's name. `size` is its width in points; the number is sized to it.
 */
export function LineDot({ line, size = 22 }: { line: Line; size?: number }) {
  const { lang } = useLanguage()
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={line.name(lang)}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: line.dot }}
    >
      {/* Overpass's figures sit above the middle of their line, so the number is nudged down a point. */}
      <Words maxFontSizeMultiplier={1} style={{ color: line.ink, fontFamily: FONTS.sansBlack, fontSize: size * 0.59, lineHeight: size * 0.59, marginTop: 1 }}>
        {line.digit}
      </Words>
    </View>
  )
}
