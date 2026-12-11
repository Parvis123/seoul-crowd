import { plateLabel } from './plate-label'

test('VoiceOver hears the line first, then the way, the verdict and what is ahead', () =>
  expect(plateLabel({ line: 'Line 1', way: 'Toward Incheon', verdict: 'Standing, with room', ahead: 'Gets crowded around 17:00.' })).toBe(
    'Line 1. Toward Incheon. Standing, with room. Gets crowded around 17:00.',
  ))

test('with nothing ahead to say it stops at the verdict', () =>
  expect(plateLabel({ line: 'Line 2', way: 'Inner loop, clockwise', verdict: 'Crowded', ahead: null })).toBe('Line 2. Inner loop, clockwise. Crowded'))
