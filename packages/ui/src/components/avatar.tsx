import { Image, StyleSheet, View } from 'react-native';
import { Text } from './text';

export interface AvatarProps {
  /** Full name; the initials are drawn and the name is spoken. */
  name: string;
  size?: number;
  /** Remote or local image; initials show until it loads. */
  uri?: string;
  background?: string;
  color?: string;
}

const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

/** Round avatar with initials (prototype `ava`), optionally a photo. */
export function Avatar({
  name,
  size = 44,
  uri,
  background = '#315CF5',
  color = '#FFFFFF',
}: AvatarProps) {
  const round = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={name}
      style={[styles.avatar, round, { backgroundColor: background }]}
    >
      <Text
        variant="label"
        weight={700}
        tone={color}
        style={{ fontSize: size * 0.32, lineHeight: size * 0.4 }}
      >
        {initials(name)}
      </Text>
      {uri ? <Image source={{ uri }} style={[StyleSheet.absoluteFill, round]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
