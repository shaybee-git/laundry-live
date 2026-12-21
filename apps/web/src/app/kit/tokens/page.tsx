import type { Metadata } from 'next';
import { TokenPreview } from '@/features/dev-tools';

export const metadata: Metadata = { title: 'Tokens', robots: { index: false } };

export default function TokensPage() {
  return <TokenPreview />;
}
