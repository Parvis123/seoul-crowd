import { expect, test } from 'vitest'

import { shopsFor } from './shops'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'

test('an iPhone is shown the App Store alone', () => expect(shopsFor(IPHONE)).toEqual(['App Store']))
test('an Android phone is shown Google Play alone', () => expect(shopsFor(ANDROID)).toEqual(['Google Play']))
test('a Mac is shown both', () => expect(shopsFor(MAC)).toEqual(['App Store', 'Google Play']))
test('a Windows computer is shown both', () => expect(shopsFor(WINDOWS)).toEqual(['App Store', 'Google Play']))
test('a browser that says nothing is shown both', () => expect(shopsFor('')).toEqual(['App Store', 'Google Play']))
