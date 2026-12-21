'use client';

import { MOTION } from '@dhulai/tokens';
import { AnimatePresence, motion } from 'motion/react';
import { Dialog } from 'radix-ui';
import { type ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { useReducedMotion } from '../lib/use-reduced-motion';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** Spoken name when there is no visible title. */
  accessibilityLabel?: string;
  children?: ReactNode;
  testID?: string;
}

const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 900;

/**
 * Glass sheet that rises from the bottom over a soft scrim. Closes on Escape,
 * a scrim click, or a downward drag. Focus is trapped while it is open.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  accessibilityLabel,
  children,
  testID,
}: BottomSheetProps) {
  const t = useTranslations();
  const reduceMotion = useReducedMotion();
  return (
    <Dialog.Root open={visible} onOpenChange={(open) => (open ? undefined : onClose())}>
      <AnimatePresence>
        {visible ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 z-60 bg-(--dh-c-scrim) backdrop-blur-[4px]"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                data-testid={testID}
                initial={reduceMotion ? { opacity: 0 } : { y: '105%' }}
                animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { y: '105%' }}
                transition={{ duration: MOTION.sheetRise.duration / 1000, ease: MOTION.easeOut }}
                drag={reduceMotion ? false : 'y'}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 1 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > DISMISS_DISTANCE || info.velocity.y > DISMISS_VELOCITY)
                    onClose();
                }}
                className="glass-sheet fixed inset-x-2 bottom-2 z-61 mx-auto flex max-w-[560px] flex-col gap-3.5 rounded-[40px] bg-(--dh-c-sheet-fill) px-5 pt-3 pb-[30px] shadow-(--dh-c-sheet-shadow) outline-none"
              >
                <span
                  aria-hidden="true"
                  className="mx-auto h-[5px] w-10 shrink-0 rounded-[3px] bg-(--dh-c-grab)"
                />
                {title ? (
                  <Dialog.Title className="font-display text-heading text-ink">
                    {title}
                  </Dialog.Title>
                ) : (
                  <Dialog.Title className="sr-only">
                    {accessibilityLabel ?? t('common.appName')}
                  </Dialog.Title>
                )}
                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
