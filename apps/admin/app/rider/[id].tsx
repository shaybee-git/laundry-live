import { useLocalSearchParams } from 'expo-router';
import { RiderReviewScreen } from '@/features/riders';

export default function RiderReviewRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RiderReviewScreen riderId={id} />;
}
