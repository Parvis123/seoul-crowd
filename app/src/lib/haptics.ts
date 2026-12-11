import * as Haptics from 'expo-haptics'

// Every tap the phone gives back goes through here, so how the app feels can be tuned in one place.
// A phone that cannot do it, or has it switched off, is not an error worth hearing about.
const quietly = (feel: () => Promise<void>) => void feel().catch(() => {})

/** A light tick: something was chosen or took hold. */
export const tick = () => quietly(() => Haptics.selectionAsync())

/** Something asked for was done. */
export const succeed = () => quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))

/** Something asked for could not be done. */
export const fail = () => quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error))
