import { stepSlot } from '@shared/view/step-slot'

describe('stepSlot', () => {
  it('starts from the half hour it is now', () => {
    expect(stepSlot(null, 10, 39, 1)).toBe(11)
    expect(stepSlot(null, 10, 39, -1)).toBe(9)
  })

  it('moves on from the half hour last stepped to', () => {
    expect(stepSlot(11, 10, 39, 1)).toBe(12)
    expect(stepSlot(11, 10, 39, -1)).toBe(10)
  })

  it('stops at the first and the last half hour', () => {
    expect(stepSlot(0, 10, 39, -1)).toBe(0)
    expect(stepSlot(38, 10, 39, 1)).toBe(38)
  })

  it('starts at the first half hour of the day outside service hours', () => {
    expect(stepSlot(null, null, 39, 1)).toBe(0)
    expect(stepSlot(null, null, 39, -1)).toBe(0)
  })

  it('has nowhere to go on a day with no figures', () => {
    expect(stepSlot(null, 3, 0, 1)).toBeNull()
  })
})
