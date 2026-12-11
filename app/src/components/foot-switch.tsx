import { usePathname } from 'expo-router'

import { onPlaces as isPlaces } from '@/lib/which-screen'
import { type ReactNode, useEffect, useState } from 'react'
import { Pressable, type PressableProps, View, type ViewProps } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

import { tick } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import { FONTS } from '@/theme/fonts'
import { useTheme } from '@/theme/use-theme'

import { Words } from './words'

// The site's switch between its two screens (site/src/components/screen-switch.tsx), moved to the foot
// of the screen where a thumb reaches it: a dark block, with the chosen side a white key set into it.

const HEIGHT = 50
const INSET = 3

export type Screen = 'trains' | 'places'

// The two signs, drawn as the platform's own pictograms are: a train seen head on, and a map pin.
function Sign({ screen, color }: { screen: Screen; color: string }) {
  const line = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      {screen === 'trains' ? (
        <>
          <Rect x={5} y={3} width={14} height={14} rx={3} {...line} />
          <Path d="M5 11h14M9 21l1.5-4M15 21l-1.5-4" {...line} />
          <Circle cx={9} cy={14} r={0.6} {...line} />
          <Circle cx={15} cy={14} r={0.6} {...line} />
        </>
      ) : (
        <>
          <Path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0Z" {...line} />
          <Circle cx={12} cy={10} r={2.5} {...line} />
        </>
      )}
    </Svg>
  )
}

/**
 * One side of the switch. The router's trigger wraps it and hands it `isFocused` and what to do when
 * pressed. The phone ticks as the finger lands, before the screen changes.
 */
export function SwitchHalf({ screen, isFocused, onPressIn, ...rest }: PressableProps & { screen: Screen; isFocused?: boolean }) {
  const { colors, scheme } = useTheme()
  const { lang, s } = useLanguage()
  const color = isFocused ? colors.ink : scheme === 'dark' ? colors.foreground : colors.plateForeground
  return (
    <Pressable
      {...rest}
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      onPressIn={(event) => {
        tick()
        onPressIn?.(event)
      }}
      style={{ flex: 1, height: HEIGHT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
    >
      <Sign screen={screen} color={color} />
      <Words style={{ color, fontFamily: lang === 'ko' ? FONTS.koreanBold : FONTS.sansBold, fontSize: 15 }}>{screen === 'trains' ? s.navTrains : s.navPlaces}</Words>
    </Pressable>
  )
}

/**
 * The strip at the foot of every screen, holding the switch. Its children are the two halves.
 * The white key slides to the chosen half on a spring, or jumps when the phone asks for less movement.
 */
export function FootSwitch({ children, style: _style, ...rest }: ViewProps & { children: ReactNode }) {
  const { colors, scheme } = useTheme()
  const { s } = useLanguage()
  const insets = useSafeAreaInsets()
  const reduced = useReducedMotion()
  // A place's sheet is open over Places, so the block stays where it is behind it.
  const onPlaces = isPlaces(usePathname())
  const [width, setWidth] = useState(0)

  const half = width / 2
  const x = useSharedValue(0)
  useEffect(() => {
    const to = onPlaces ? half : 0
    x.value = reduced ? to : withSpring(to, { duration: 250, dampingRatio: 1 })
  }, [onPlaces, half, reduced, x])
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }))

  return (
    <View
      {...rest}
      style={{
        paddingTop: 10,
        paddingHorizontal: 16,
        paddingBottom: Math.max(insets.bottom, 10),
        backgroundColor: colors.background,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      }}
    >
      <View
        accessibilityRole="tablist"
        accessibilityLabel={s.navLabel}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ height: HEIGHT, flexDirection: 'row', borderRadius: 6, backgroundColor: colors.plate }}
      >
        {width > 0 && (
          <Animated.View
            style={[
              {
                position: 'absolute',
                top: INSET,
                bottom: INSET,
                left: INSET,
                width: half - INSET * 2,
                borderRadius: 3,
                backgroundColor: scheme === 'dark' ? colors.foreground : '#FFFFFF',
              },
              slide,
            ]}
          />
        )}
        {children}
      </View>
    </View>
  )
}
