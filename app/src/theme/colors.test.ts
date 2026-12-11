import { COLORS } from './colors'

test('light and dark define the same colours', () => {
  expect(Object.keys(COLORS.dark).sort()).toEqual(Object.keys(COLORS.light).sort())
})

test('every colour is a value React Native can draw', () => {
  for (const palette of Object.values(COLORS))
    for (const value of Object.values(palette)) expect(value).toMatch(/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$|^rgba?\(/)
})

test('the page colours match the site', () => {
  expect(COLORS.light.background.toLowerCase()).toBe('#eceef0')
  expect(COLORS.dark.background.toLowerCase()).toBe('#0b0e13')
})

test('the four level colours are the same by day and after dark', () => {
  const levels = (p: typeof COLORS.light) => [p.level0, p.level1, p.level2, p.level3]
  expect(levels(COLORS.light)).toEqual(['#2FD08C', '#F0CD38', '#FF9438', '#FF4D5E'])
  expect(levels(COLORS.dark)).toEqual(levels(COLORS.light))
})
