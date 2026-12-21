import { STRINGS } from '@shared/strings'

import { readLine, slotAt } from '@shared/view/chart-read'

const s = STRINGS.en
const slots = ['05:30', '06:00', '06:30', '07:00']

test('a finger at the left edge reads the first half hour', () => expect(slotAt(0, 400, 4)).toBe(0))
test('a finger part way along reads the half hour under it', () => expect(slotAt(250, 400, 4)).toBe(2))
test('a finger past the right edge keeps the last half hour', () => expect(slotAt(460, 400, 4)).toBe(3))
test('a finger past the left edge keeps the first half hour', () => expect(slotAt(-20, 400, 4)).toBe(0))
test('before the chart is measured there is nothing to read', () => expect(slotAt(10, 0, 4)).toBeNull())
test('a chart with no half hours has nothing to read', () => expect(slotAt(10, 400, 0)).toBeNull())

test('the line names the half hour and how full its trains are', () => expect(readLine(s, slots, [20, 50, 100, 130], 2)).toBe('06:30 · Crowded'))
test('each band has its own words', () => expect(readLine(s, slots, [20, 50, 100, 130], 0)).toBe(`05:30 · ${s.verdicts[0]}`))
test('a half hour with no figure says there are no trains', () => expect(readLine(s, slots, [20, null, 100, 130], 1)).toBe('06:00 · No trains'))
test('it speaks Korean too', () => expect(readLine(STRINGS.ko, slots, [20, 50, 100, 130], 2)).toBe(`06:30 · ${STRINGS.ko.verdicts[2]}`))
