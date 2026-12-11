import { STRINGS } from '@shared/strings'

import { aheadLine } from './ahead-line'

const s = STRINGS.en

test('a plate says when it eases', () => expect(aheadLine(s, { kind: 'eases', at: '19:30' })).toBe('Eases around 19:30.'))
test('a plate says when it gets crowded', () => expect(aheadLine(s, { kind: 'crowds', at: '17:00' })).toBe('Gets crowded around 17:00.'))
test('a plate says when waiting will not help', () => expect(aheadLine(s, { kind: 'staysCrowded' })).toBe('Crowded until the last train.'))
test('a plate that stays clear says nothing about what is ahead', () => expect(aheadLine(s, { kind: 'staysClear' })).toBeNull())
test('after the last train there is nothing ahead to say', () => expect(aheadLine(s, null)).toBeNull())
test('it speaks Korean too', () => expect(aheadLine(STRINGS.ko, { kind: 'staysClear' })).toBeNull())
