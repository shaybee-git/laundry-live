import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const supported = Platform.OS === 'ios' || Platform.OS === 'android';

/** Light tap for presses (master prompt §4: press → light haptic). */
export function tapHaptic(): void {
  if (supported) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/** Selection tick for toggles, segments and steppers. */
export function selectionHaptic(): void {
  if (supported) void Haptics.selectionAsync();
}

/** Success for confirmations (order placed, slide to confirm). */
export function successHaptic(): void {
  if (supported) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}
