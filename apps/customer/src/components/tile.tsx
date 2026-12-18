import type { IconName } from '@dhulai/tokens';
import { Icon } from '@dhulai/ui';
import { type StyleProp, View, type ViewStyle } from 'react-native';

export interface TileProps {
  icon: IconName;
  size?: number;
  radius?: number;
  background: string;
  color: string;
  iconSize?: 's' | 'm' | 'l' | 'xl';
  style?: StyleProp<ViewStyle>;
}

/** Rounded icon square used across the screens (prototype `.tile`). */
export function Tile({
  icon,
  size = 44,
  radius = 16,
  background,
  color,
  iconSize = 'm',
  style,
}: TileProps) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: background,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Icon name={icon} size={iconSize} color={color} />
    </View>
  );
}
