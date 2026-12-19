import { useLocalSearchParams } from 'expo-router';
import { VendorOrderScreen } from '@/features/vendor-orders';

export default function VendorOrderRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <VendorOrderScreen orderId={id} />;
}
