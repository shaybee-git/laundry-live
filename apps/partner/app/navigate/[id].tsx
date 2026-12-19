import { useLocalSearchParams } from 'expo-router';
import { NavigateScreen } from '@/features/rider-tasks';

export default function NavigateScreenRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <NavigateScreen taskId={id} />;
}
