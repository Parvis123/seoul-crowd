import { STRINGS } from '@shared/strings'

import { aheadLine } from '@shared/view/ahead-line'

const s = STRINGS.en

test('a plate says when it eases', () => expect(aheadLine(s, { kind: 'eases', at: '19:30' })).toBe('Eases around 19:30.'))
test('a plate says when it gets crowded', () => expect(aheadLine(s, { kind: 'crowds', at: '17:00' })).toBe('Gets crowded around 17:00.'))
test('a plate says when waiting will not help', () => expect(aheadLine(s, { kind: 'staysCrowded' })).toBe('Crowded until the last train.'))
test('a plate that stays clear says so, so every plate has the line', () => expect(aheadLine(s, { kind: 'staysClear' })).toBe('Not crowded for the rest of the day.'))
test('after the last train there is nothing ahead to say', () => expect(aheadLine(s, null)).toBeNull())
test('it speaks Korean too', () => expect(aheadLine(STRINGS.ko, { kind: 'staysClear' })).toBe('오늘은 막차까지 혼잡하지 않습니다.'))
