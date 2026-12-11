import { usePathname } from 'expo-router'
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui'

import { FootSwitch, SwitchHalf } from '@/components/foot-switch'
import { trainsAgain } from '@/lib/trains-again'
import { onPlaces } from '@/lib/which-screen'

// The two screens, with the switch at the foot. Each screen keeps its place while the other shows.
export default function Screens() {
  const onTrains = !onPlaces(usePathname())
  return (
    <Tabs activityEnabled>
      <TabSlot />
      <TabList asChild>
        <FootSwitch>
          {/* Pressing Trains while already on it goes back to the reader's own station, the way a tab bar does. */}
          <TabTrigger name="trains" href="/" asChild onPress={() => onTrains && trainsAgain()}>
            <SwitchHalf screen="trains" />
          </TabTrigger>
          <TabTrigger name="places" href="/places" asChild>
            <SwitchHalf screen="places" />
          </TabTrigger>
        </FootSwitch>
      </TabList>
    </Tabs>
  )
}
