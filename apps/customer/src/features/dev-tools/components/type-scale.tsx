import { TYPE_SCALE, type TypeRole } from '@dhulai/tokens';
import { Text, View } from 'react-native';

// Full class names so Tailwind finds them when scanning the source.
const ROLE_CLASSES: Record<TypeRole, string> = {
  display: 'font-display-bold text-display',
  title: 'font-display-bold text-title',
  heading: 'font-display-semibold text-heading',
  label: 'font-display-semibold text-label',
  body: 'font-body text-body',
  caption: 'font-body-medium text-caption',
};

export function TypeScale() {
  return (
    <View className="gap-3">
      {(Object.keys(ROLE_CLASSES) as TypeRole[]).map((role) => (
        <View key={role} className="gap-0.5">
          <Text className={`${ROLE_CLASSES[role]} text-ink`}>
            {role === 'display' || role === 'title' ? 'Rs 1,250' : 'Fresh, folded, on time'}
          </Text>
          <Text className="font-body text-caption text-muted">
            {role} · {TYPE_SCALE[role].size}/{TYPE_SCALE[role].weight}
          </Text>
        </View>
      ))}
      <Text className="font-urdu text-heading text-ink" style={{ writingDirection: 'rtl' }}>
        اردو
      </Text>
      <Text className="font-body text-caption text-muted">urdu · Noto Nastaliq Urdu</Text>
    </View>
  );
}
