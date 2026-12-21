import { Text, View } from 'react-native';

// Status is always a dot plus a label, never colour alone.
const STATUSES = [
  { label: 'Delivered', pill: 'bg-success-bg', dot: 'bg-success', text: 'text-success-fg' },
  { label: 'Running late', pill: 'bg-warning-bg', dot: 'bg-warning', text: 'text-warning-fg' },
  { label: 'Pickup failed', pill: 'bg-danger-bg', dot: 'bg-danger', text: 'text-danger-fg' },
  { label: 'Out for delivery', pill: 'bg-info-bg', dot: 'bg-info', text: 'text-info-fg' },
] as const;

export function StatusPills() {
  return (
    <View className="flex-row flex-wrap gap-2">
      {STATUSES.map((status) => (
        <View
          key={status.label}
          className={`flex-row items-center gap-1.5 rounded-pill px-3 py-1.5 ${status.pill}`}
        >
          <View className={`h-2 w-2 rounded-pill ${status.dot}`} />
          <Text className={`font-body-semibold text-caption ${status.text}`}>{status.label}</Text>
        </View>
      ))}
    </View>
  );
}
