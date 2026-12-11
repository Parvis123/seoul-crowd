import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

/** True while the phone asks for less movement. Movement then becomes a fade, or nothing. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    let live = true
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => live && setReduced(on))
    const watch = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced)
    return () => {
      live = false
      watch.remove()
    }
  }, [])
  return reduced
}
