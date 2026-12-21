'use client';

import { AnimatePresence, motion } from 'motion/react';
import {
  type ReactNode,
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Icon } from '../icons/icon';
import { TIMING } from '../motion/timing';

interface ToastApi {
  /** Show a short confirmation at the top of the screen. */
  show: (message: string) => void;
}

const ToastContext = createContext<ToastApi>({ show: () => undefined });

/** How long a toast stays before it leaves (prototype: 2200 ms). */
const VISIBLE_MS = 2200;

/** Hosts the single toast slot; wrap the page once. Messages are announced politely. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const nextId = useRef(0);
  const show = useCallback((message: string) => {
    nextId.current += 1;
    setToast({ id: nextId.current, message });
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);
  const api = useMemo(() => ({ show }), [show]);
  return (
    <ToastContext value={api}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-5 top-[60px] z-80 flex justify-center"
      >
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.id}
              initial={{ y: -100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -100, opacity: 0, transition: { duration: 0.35 } }}
              transition={TIMING.lens}
              className="glass-card flex w-full max-w-[420px] items-center gap-2.5 rounded-pill bg-(--dh-c-toast-fill) px-3.5 py-3 shadow-(--dh-c-toast-shadow)"
            >
              <span className="flex size-[30px] items-center justify-center rounded-[10px] bg-[#9DB8FF] text-[#13204A]">
                <Icon name="check" size="s" />
              </span>
              <span className="flex-1 font-display text-sm font-semibold text-white">
                {toast.message}
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}

export const useToast = (): ToastApi => use(ToastContext);
