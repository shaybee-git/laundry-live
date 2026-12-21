import { Text, View } from 'react-native';

interface ColorSwatchProps {
  name: string;
  value: string;
}

export function ColorSwatch({ name, value }: ColorSwatchProps) {
  return (
    <View className="w-[30%] gap-1">
      <View
        accessibilityLabel={`${name} ${value}`}
        className="h-14 rounded-input border border-rim"
        style={{ backgroundColor: value }}
      />
      <Text className="font-body-medium text-caption text-ink" numberOfLines={1}>
        {name}
      </Text>
      <Text className="font-body text-caption text-muted" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
