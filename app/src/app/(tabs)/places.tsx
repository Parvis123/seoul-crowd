import { View } from 'react-native'

import { useTheme } from '@/theme/use-theme'

// The wall, with nothing on it yet.
export default function Wall() {
  const { colors } = useTheme()
  return <View style={{ flex: 1, backgroundColor: colors.background }} />
}
