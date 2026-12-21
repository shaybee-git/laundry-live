import { useLocalSearchParams } from 'expo-router';
import { PickupScreen } from '@/features/rider-tasks';

export default function PickupScreenRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PickupScreen taskId={id} />;
}
