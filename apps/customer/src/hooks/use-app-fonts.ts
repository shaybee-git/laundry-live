import { NATIVE_FONT_FACES } from '@dhulai/tokens';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  NotoNastaliqUrdu_400Regular,
  NotoNastaliqUrdu_700Bold,
} from '@expo-google-fonts/noto-nastaliq-urdu';
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from '@expo-google-fonts/outfit';
import { useFonts } from 'expo-font';

/** Loads Outfit, Inter and Noto Nastaliq Urdu under the face names from @dhulai/tokens. */
export function useAppFonts(): [loaded: boolean, error: Error | null] {
  return useFonts({
    [NATIVE_FONT_FACES.display[400]]: Outfit_400Regular,
    [NATIVE_FONT_FACES.display[500]]: Outfit_500Medium,
    [NATIVE_FONT_FACES.display[600]]: Outfit_600SemiBold,
    [NATIVE_FONT_FACES.display[700]]: Outfit_700Bold,
    [NATIVE_FONT_FACES.display[800]]: Outfit_800ExtraBold,
    [NATIVE_FONT_FACES.body[400]]: Inter_400Regular,
    [NATIVE_FONT_FACES.body[500]]: Inter_500Medium,
    [NATIVE_FONT_FACES.body[600]]: Inter_600SemiBold,
    [NATIVE_FONT_FACES.body[700]]: Inter_700Bold,
    [NATIVE_FONT_FACES.urdu[400]]: NotoNastaliqUrdu_400Regular,
    [NATIVE_FONT_FACES.urdu[700]]: NotoNastaliqUrdu_700Bold,
  });
}
