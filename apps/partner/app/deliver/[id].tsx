import { useLocalSearchParams } from 'expo-router';
import { DeliverScreen } from '@/features/rider-tasks';

export default function DeliverScreenRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DeliverScreen taskId={id} />;
}
