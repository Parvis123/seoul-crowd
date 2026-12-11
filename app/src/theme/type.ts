import type { TextStyle } from 'react-native'

import type { Lang } from '@shared/strings'

import { FONTS } from './fonts'

// One text style per role in the type table of docs/platform.md. Sizes are the site's pixels, as points.
// On a phone each weight is a font of its own, so a style picks its face by language and weight.
// Colour is not set here: the same role is dark on a board and light on a plate.

const face = (lang: Lang, english: string, korean: string) => (lang === 'ko' ? korean : english)

// The site sets its big words on a line as tall as the letters. A phone cuts the tops off letters set that
// tight, so the line is a fifth taller and the text is pulled back in by the same amount: the words sit
// where the site's do and nothing around them moves.
const tight = (size: number): TextStyle => ({ fontSize: size, lineHeight: size * 1.2, marginVertical: -size * 0.1 })

export const TYPE = {
  /** The verdict on a plate. */
  verdict: (lang: Lang): TextStyle => (lang === 'ko' ? { fontFamily: FONTS.displayKo, ...tight(34) } : { fontFamily: FONTS.displayEn, ...tight(30), letterSpacing: -0.45 }),
  /** The station's name on its board. The site sets Korean at weight 900; the app carries Pretendard only up to bold. */
  boardName: (lang: Lang): TextStyle => (lang === 'ko' ? { fontFamily: FONTS.koreanBold, ...tight(30) } : { fontFamily: FONTS.sansBold, ...tight(30), letterSpacing: -0.45 }),
  /** Notes, and the line on a plate about what is ahead. */
  note: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sans, FONTS.korean), fontSize: 15, lineHeight: 22 }),
  /** The way a plate's trains go, and other labels on a plate. */
  plateLabel: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sansSemi, FONTS.koreanSemi), fontSize: 15, lineHeight: 20 }),
  /** A neighbouring stop on the board. */
  neighbour: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sansSemi, FONTS.koreanSemi), fontSize: 13, lineHeight: 17 }),
  /** The station's name in the other language, and a branch's note. */
  small: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sans, FONTS.korean), fontSize: 13, lineHeight: 17 }),
  /** The title of a list plate on Places, and of a part of a place's sheet. */
  plateTitle: (lang: Lang): TextStyle => (lang === 'ko' ? { fontFamily: FONTS.displayKo, ...tight(24) } : { fontFamily: FONTS.displayEn, ...tight(22), letterSpacing: -0.22 }),
  /** A place's headline in its sheet. */
  placeHeadline: (lang: Lang): TextStyle => (lang === 'ko' ? { fontFamily: FONTS.displayKo, ...tight(40) } : { fontFamily: FONTS.displayEn, ...tight(44), letterSpacing: -0.97 }),
  /** A place's name in a row. */
  rowName: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sansSemi, FONTS.koreanSemi), fontSize: 16, lineHeight: 21 }),
  /** What a row ends in: a crowd level or a number of people. */
  rowEnd: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sansSemi, FONTS.koreanSemi), fontSize: 14, lineHeight: 18 }),
  /** The times under a chart. */
  tick: (lang: Lang): TextStyle => ({ fontFamily: face(lang, FONTS.sans, FONTS.korean), fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] }),
} as const
