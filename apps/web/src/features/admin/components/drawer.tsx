'use client';

import { IconButton } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef } from 'react';

/** Detail drawer from the right (orders, customers). Esc and the backdrop close it. */
export function Drawer({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const t = useTranslations('common');
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    panel.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={title}>
      <button
        type="button"
        aria-label={t('close')}
        className="absolute inset-0 bg-[#0B1533]/40"
        onClick={onClose}
      />
      <div
        ref={panel}
        tabIndex={-1}
        className="absolute inset-y-0 end-0 flex w-full max-w-[440px] flex-col gap-4 overflow-y-auto bg-field p-5 shadow-[-20px_0_50px_rgba(14,26,61,0.25)] outline-none"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="m-0 font-display text-title text-ink">{title}</h2>
          <IconButton icon="x" accessibilityLabel={t('close')} onPress={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}
