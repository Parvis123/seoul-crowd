import { BlackHanSans_400Regular } from '@expo-google-fonts/black-han-sans'
import { Bungee_400Regular } from '@expo-google-fonts/bungee'
import { DoHyeon_400Regular } from '@expo-google-fonts/do-hyeon'
import {
  Overpass_400Regular,
  Overpass_600SemiBold,
  Overpass_700Bold,
  Overpass_800ExtraBold,
  Overpass_900Black,
} from '@expo-google-fonts/overpass'
import { useFonts } from 'expo-font'

// The site's faces, in the weights it loads at the top of site/src/index.css.
// On a phone each weight is a font of its own, named here by what it is for.
export const FONTS = {
  /** English text. */
  sans: 'Overpass_400Regular',
  sansSemi: 'Overpass_600SemiBold',
  sansBold: 'Overpass_700Bold',
  sansExtra: 'Overpass_800ExtraBold',
  sansBlack: 'Overpass_900Black',
  /** Korean text. */
  korean: 'Pretendard-Regular',
  koreanSemi: 'Pretendard-SemiBold',
  koreanBold: 'Pretendard-Bold',
  /** Headlines and the words on signs. */
  displayEn: 'Overpass_700Bold',
  displayKo: 'DoHyeon_400Regular',
  /** The name of the app. */
  wordmarkEn: 'Bungee_400Regular',
  wordmarkKo: 'BlackHanSans_400Regular',
} as const

/** Loads every font. True once they are all in, or once loading has failed and the phone's own font must do. */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({
    Overpass_400Regular,
    Overpass_600SemiBold,
    Overpass_700Bold,
    Overpass_800ExtraBold,
    Overpass_900Black,
    DoHyeon_400Regular,
    Bungee_400Regular,
    BlackHanSans_400Regular,
    'Pretendard-Regular': require('../../assets/fonts/Pretendard-Regular.otf'),
    'Pretendard-SemiBold': require('../../assets/fonts/Pretendard-SemiBold.otf'),
    'Pretendard-Bold': require('../../assets/fonts/Pretendard-Bold.otf'),
  })
  return loaded || error !== null
}
