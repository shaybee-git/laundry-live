import type { Metadata } from 'next';
import { KitView } from '@/features/kit';

export const metadata: Metadata = { title: { absolute: 'UI kit · Dhulai' } };

export default function KitRoute() {
  return <KitView />;
}
