import { type ReactNode, useEffect } from 'react'
import { View } from 'react-native'
import Animated, { Easing, type SharedValue, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import Svg, { Circle, Path } from 'react-native-svg'

import { useReducedMotion } from '@/lib/use-reduced-motion'
import { COLORS } from '@/theme/colors'

// The site's mark, from site/src/components/crowd-mark.tsx: five people, one in each crowd colour.
// Change the two together, and app/scripts/draw-images.py with them.
//
// Each person is a drawing of their own, 14 units longer at the foot than the site's and cut off at the
// mark's edge, so when one rises no feet show.

const BOX = { left: 24, top: 37, width: 102, height: 89 }
const { level0, level1, level2, level3 } = COLORS.light

/** One shift of weight takes this long. */
const CYCLE = 2200
/** How far each person is into their shift when the mark first shows, back row first, in milliseconds. */
const STARTS = [280, 1380, 830, 1820, 1000]
/** How far a person rises, in points. */
const RISE = 3

const back = (cx: number, fill: string) => (
  <>
    <Circle cx={cx} cy={50} r={11} fill={fill} />
    <Path d={`M${cx - 14} 140V79a14 14 0 0 1 28 0V140Z`} fill={fill} />
  </>
)

// The two in front are ringed in the colour behind the mark, so they stand clear of the three behind.
const front = (cx: number, fill: string, ground: string) => (
  <>
    <Circle cx={cx} cy={80} r={16} fill={ground} />
    <Path d={`M${cx - 20} 140V114a20 20 0 0 1 40 0V140Z`} fill={ground} />
    <Circle cx={cx} cy={80} r={13} fill={fill} />
    <Path d={`M${cx - 17} 140V114a17 17 0 0 1 34 0V140Z`} fill={fill} />
  </>
)

/** Room above the mark for a head to rise into, in points. */
const HEADROOM = RISE + 1
/** How much longer than the mark each person is drawn at the foot, in the drawing's own units. */
const FOOT = 14

function Person({ clock, start, scale, children }: { clock: SharedValue<number>; start: number; scale: number; children: ReactNode }) {
  const style = useAnimatedStyle(() => {
    const at = (clock.value + start / CYCLE) % 1
    const up = Easing.inOut(Easing.ease)(at < 0.5 ? at * 2 : (1 - at) * 2)
    return { transform: [{ translateY: -RISE * up }] }
  })
  // The drawing runs from the headroom above the mark to below its foot, so nothing of it is cut off as it moves.
  const above = HEADROOM / scale
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: BOX.width * scale, height: (above + BOX.height + FOOT) * scale }, style]}>
      <Svg width="100%" height="100%" viewBox={`${BOX.left} ${BOX.top - above} ${BOX.width} ${above + BOX.height + FOOT}`}>
        {children}
      </Svg>
    </Animated.View>
  )
}

/**
 * The crowd mark, `size` points wide. `ground` is the colour behind it. With `moving`, the five people
 * shift their weight, each in their own time, unless the phone asks for less movement.
 * It is decoration, so it is hidden from VoiceOver.
 */
export function CrowdMark({ size, ground, moving = false }: { size: number; ground: string; moving?: boolean }) {
  const still = useReducedMotion() || !moving
  const clock = useSharedValue(0)

  useEffect(() => {
    if (still) {
      cancelAnimation(clock)
      clock.value = 0
      return
    }
    clock.value = withRepeat(withTiming(1, { duration: CYCLE, easing: Easing.linear }), -1)
    return () => cancelAnimation(clock)
  }, [still, clock])

  // Standing still, everyone is at the foot of their shift.
  const starts = still ? [0, 0, 0, 0, 0] : STARTS
  const scale = size / BOX.width
  const people = [back(40, level0), back(75, level1), back(110, level2), front(57, level3, ground), front(93, level0, ground)]
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: BOX.height * scale }}>
      {/* The window the people are seen through: it ends at the mark's foot, and has headroom above. */}
      <View style={{ position: 'absolute', top: -HEADROOM, right: 0, bottom: 0, left: 0, overflow: 'hidden' }}>
        {people.map((drawing, i) => (
          <Person key={i} clock={clock} start={starts[i]} scale={scale}>
            {drawing}
          </Person>
        ))}
      </View>
    </View>
  )
}
