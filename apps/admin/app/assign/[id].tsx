import { useLocalSearchParams } from 'expo-router';
import { AssignScreen } from '@/features/orders';

export default function AssignRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AssignScreen orderId={id} />;
}
