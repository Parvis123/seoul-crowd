import type { ComponentRef, Ref } from 'react'
import { Text, type TextProps } from 'react-native'

import { FONTS } from '@/theme/fonts'

/** How far the phone's text-size setting may enlarge the app's words. Past this the boards and plates break. */
export const LARGEST = 1.3

/**
 * The app's text. Korean breaks between words, not inside them. The phone's text-size setting is
 * followed up to a limit. Overpass's middle dot has no width, so that one character is set in Pretendard.
 */
export function Words({ children, ...rest }: TextProps & { ref?: Ref<ComponentRef<typeof Text>> }) {
  const parts = typeof children === 'string' && children.includes('·') ? children.split('·') : null
  return (
    <Text lineBreakStrategyIOS="hangul-word" maxFontSizeMultiplier={LARGEST} {...rest}>
      {parts
        ? parts.flatMap((part, i) =>
            i === 0
              ? [part]
              : [
                  <Text key={i} style={{ fontFamily: FONTS.korean }}>
                    ·
                  </Text>,
                  part,
                ],
          )
        : children}
    </Text>
  )
}
