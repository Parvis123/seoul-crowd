import { useEffect } from 'react'
import { type DimensionValue, View, type ViewStyle } from 'react-native'
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'

import type { Shape } from '@/lib/shape'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import { useTheme } from '@/theme/use-theme'

import { LINE_KEY } from './name-board'

// The grey shapes shown while the figures load. Each outline is measured to match what replaces it,
// so nothing moves when the figures arrive. Change a screen's layout and its outline together.

/** A grey bar standing in for a line of text or a shape. It pulses slowly, and holds still when the phone asks for less movement. */
export function Bar({ width, height, color, style }: { width: DimensionValue; height: number; color?: string; style?: ViewStyle }) {
  const { colors } = useTheme()
  const reduced = useReducedMotion()
  const strength = useSharedValue(1)
  useEffect(() => {
    if (reduced) {
      cancelAnimation(strength)
      strength.value = 1
      return
    }
    strength.value = withRepeat(withTiming(0.5, { duration: 1000, easing: Easing.inOut(Easing.ease) }), -1, true)
    return () => cancelAnimation(strength)
  }, [reduced, strength])
  const pulse = useAnimatedStyle(() => ({ opacity: strength.value }))
  return <Animated.View style={[{ width, height, borderRadius: 4, backgroundColor: color ?? colors.accent }, style, pulse]} />
}

/** The name board in outline: the band, the name in both languages, a key for each line where there is more than one, the neighbours on the line shown and the search at its foot. */
export function BoardOutline({ rows, spurs }: Pick<Shape, 'rows' | 'spurs'>) {
  const { colors } = useTheme()
  return (
    <View style={{ overflow: 'hidden', borderRadius: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card }}>
      <Bar width="100%" height={12} style={{ borderRadius: 0 }} />
      <View style={{ alignItems: 'center', gap: 4, paddingTop: 18 }}>
        <View style={{ height: 30, justifyContent: 'center' }}>
          <Bar width={144} height={24} />
        </View>
        <Bar width={40} height={13} />
      </View>
      {/* A key for each line, where there is more than one. */}
      {rows > 1 && (
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 16 }}>
          {Array.from({ length: rows }, (_, key) => (
            <Bar key={key} width="auto" height={LINE_KEY} style={{ flex: 1, borderRadius: 6 }} />
          ))}
        </View>
      )}
      {/* The stops of the one line shown. */}
      <View style={{ gap: 8, paddingHorizontal: 10, paddingTop: 14 }}>
        {[0].map((row) => (
          <View key={row}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Bar width={80} height={14} style={{ marginLeft: 4 }} />
              <Bar width={38} height={38} style={{ borderRadius: 19 }} />
              <Bar width={80} height={14} style={{ marginRight: 4 }} />
            </View>
            {/* A branch's first stop and where it leads, under the main stop. */}
            {row < spurs && (
              <View style={{ height: 27, justifyContent: 'center' }}>
                <Bar width={96} height={12} style={{ marginLeft: 4 }} />
              </View>
            )}
          </View>
        ))}
      </View>
      <View style={{ marginTop: 10, height: 55, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: colors.border }}>
        <Bar width={20} height={20} />
        <Bar width={144} height={16} />
      </View>
    </View>
  )
}
