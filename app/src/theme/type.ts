import type { TextStyle } from 'react-native'

import type { Lang } from '@shared/strings'

import { FONTS } from './fonts'

// One text style per role in the type table of docs/platform.md. Sizes are the site's pixels, as points.
// On a phone each weight is a font of its own, so a style picks its face by language and weight.
// Colour is not set here: the same role is dark on a board and light on a plate.

const face = (lang: Lang, english: string, korean: string) => (lang === 'ko' ? korean : english)

export const TYPE = {
  /** The verdict on a plate. */
  verdict: (lang: Lang): TextStyle =>
    lang === 'ko' ? { fontFamily: FONTS.displayKo, fontSize: 34, lineHeight: 34 } : { fontFamily: FONTS.displayEn, fontSize: 30, lineHeight: 30, letterSpacing: -0.45 },
  /** The station's name on its board. The site sets Korean at weight 900; the app carries Pretendard only up to bold. */
  boardName: (lang: Lang): TextStyle =>
    lang === 'ko' ? { fontFamily: FONTS.koreanBold, fontSize: 30, lineHeight: 30 } : { fontFamily: FONTS.sansBold, fontSize: 30, lineHeight: 30, letterSpacing: -0.45 },
  /** Notes, and the line on a plate about what is ahead. */
  note: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sans, FONTS.korean), fontSize: 15, lineHeight: 22 }),
  /** The way a plate's trains go, and other labels on a plate. */
  plateLabel: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sansSemi, FONTS.koreanSemi), fontSize: 15, lineHeight: 20 }),
  /** A neighbouring stop on the board. */
  neighbour: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sansSemi, FONTS.koreanSemi), fontSize: 13, lineHeight: 17 }),
  /** The station's name in the other language, and a branch's note. */
  small: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sans, FONTS.korean), fontSize: 13, lineHeight: 17 }),
  /** The times under a chart. */
  tick: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sans, FONTS.korean), fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] }),
} as const
