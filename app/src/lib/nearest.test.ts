import type { Station } from '@shared/model/station'

import { nearEnough, nearestStation } from './nearest'

const at = (key: string, location: { lat: number; lng: number } | null) => ({ key, location }) as unknown as Station

const gangnam = at('gangnam', { lat: 37.4979, lng: 127.0276 })
const yeoksam = at('yeoksam', { lat: 37.5006, lng: 127.0364 })
const nowhere = at('nowhere', null)
const nearGangnam = { lat: 37.498, lng: 127.028 }
const busan = { lat: 35.1796, lng: 129.0756 }

test('the closer of two stations wins', () => expect(nearestStation(nearGangnam, [yeoksam, gangnam])).toBe(gangnam))
test('a station with no location is skipped', () => expect(nearestStation(nearGangnam, [nowhere, yeoksam])).toBe(yeoksam))
test('nothing within 15km gives null', () => expect(nearestStation(busan, [gangnam, yeoksam])).toBeNull())
test('an empty list gives null', () => expect(nearestStation(nearGangnam, [])).toBeNull())
test('the distance allowed can be changed', () => expect(nearestStation(nearGangnam, [yeoksam], 0.1)).toBeNull())

test('a fix good to a few hundred metres can pick a station', () => expect(nearEnough(300)).toBe(true))
test('an approximate fix, kilometres wide, cannot', () => expect(nearEnough(3000)).toBe(false))
test('a fix that does not say how good it is cannot', () => expect(nearEnough(null)).toBe(false))
