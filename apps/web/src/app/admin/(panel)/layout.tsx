import { Suspense } from 'react';
import { AdminShell } from '@/features/admin';
import { LoadingBlocks } from '@/components/query-state';

/** Sidebar + page. Pages read the URL, so they render inside Suspense. */
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminShell>
      <Suspense
        fallback={
          <div className="p-6">
            <LoadingBlocks rows={4} />
          </div>
        }
      >
        {children}
      </Suspense>
    </AdminShell>
  );
}
