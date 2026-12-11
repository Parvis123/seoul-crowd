import { wayOut } from './way-out'

test('a sheet opened from Places goes back to it', () => expect(wayOut(true)).toBe('back'))
test('a sheet opened by a link, with nothing under it, goes to Places', () => expect(wayOut(false)).toBe('places'))
