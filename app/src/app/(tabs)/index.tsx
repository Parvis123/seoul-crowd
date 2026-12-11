import { ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { TrainCrowding } from '@shared/model/crowding'

import { useCrowding } from '@/api/queries'
import { NameBoard } from '@/components/name-board'
import { BoardOutline } from '@/components/outline'
import { useNow } from '@/lib/use-now'
import { useTheme } from '@/theme/use-theme'

// For now: the name board alone, to look at it beside the site's. The whole screen comes next.
const LOOK_AT = '서울역'

export default function Trains() {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const { stations, crowding } = useCrowding()
  const station = stations && crowding ? (stations.stations.find((each) => each.name('ko') === LOOK_AT) ?? crowding.stations[0]) : null
  const now = useNow()
  const outlooks = station && crowding ? crowding.outlooks(station, TrainCrowding.today(now), crowding.slotAt(now)) : []
  const lines = [...new Set(outlooks.map((each) => each.line))]
  const branches = outlooks.flatMap(({ line, heading, toward, loop }) => (toward && !loop ? [{ line, heading, toward }] : []))
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: insets.top + 14, gap: 16 }}>
      {station && stations && crowding ? (
        <NameBoard station={station} stations={stations} lines={lines} branches={branches} opens={(each) => crowding.covers(each)} onOpen={() => {}} />
      ) : null}
      <BoardOutline rows={2} spurs={0} />
    </ScrollView>
  )
}
