import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui'

import { FootSwitch, SwitchHalf } from '@/components/foot-switch'

// The two screens, with the switch at the foot. Each screen keeps its place while the other shows.
export default function Screens() {
  return (
    <Tabs activityEnabled>
      <TabSlot />
      <TabList asChild>
        <FootSwitch>
          <TabTrigger name="trains" href="/" asChild>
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
