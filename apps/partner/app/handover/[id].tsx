import { useLocalSearchParams } from 'expo-router';
import { HandoverScreen } from '@/features/rider-tasks';

export default function HandoverScreenRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <HandoverScreen taskId={id} />;
}
