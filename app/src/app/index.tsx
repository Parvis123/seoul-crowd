import { Text, View } from 'react-native'

import { STRINGS } from '@shared/strings'

export default function Index() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>{STRINGS.en.title}</Text>
    </View>
  )
}
