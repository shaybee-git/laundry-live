'use client';

import { type ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { CnicCard } from '../illustrations/cnic-card';
import { Card } from './card';

export interface SelfieFrameProps {
  /** Taken photo. */
  uri?: string;
  /** Live camera preview. */
  children?: ReactNode;
  onPress?: () => void;
}

/** Arch-shaped selfie frame with a white and blue ring (rider sign-up). */
export function SelfieFrame({ uri, children, onPress }: SelfieFrameProps) {
  const t = useTranslations();
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={uri ? t('upload.retake') : t('upload.tapSelfie')}
      aria-description={t('upload.selfieHint')}
      className="relative mx-auto block h-[300px] w-[250px] overflow-hidden rounded-t-[125px] rounded-b-[140px] bg-[#13204A] shadow-[0_0_0_4px_#FFFFFF,0_0_0_8px_rgba(49,92,245,0.35),0_10px_30px_rgba(23,37,84,0.1)] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-primary"
    >
      {uri ? (
        <img src={uri} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        (children ?? (
          <span className="absolute inset-0 flex items-center justify-center">
            <Icon name="user" size={120} color="rgba(157,184,255,0.55)" />
          </span>
        ))
      )}
      {uri ? null : (
        <span className="absolute inset-x-0 bottom-[22px] text-center font-display text-sm font-semibold text-white">
          {t('upload.tapSelfie')}
        </span>
      )}
    </button>
  );
}

export interface CnicUploadProps {
  side: 'front' | 'back';
  /** Photo of the card once taken. */
  uri?: string;
  onPress?: () => void;
}

/** CNIC tile: placeholder card art until the photo is taken, then a tick. */
export function CnicUpload({ side, uri, onPress }: CnicUploadProps) {
  const t = useTranslations();
  const name = side === 'front' ? t('upload.cnicFront') : t('upload.cnicBack');
  const status = uri ? t('upload.added', { side: name }) : t('upload.add', { side: name });
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={status}
      aria-description={t('upload.cnicHint')}
      className="flex-1 rounded-card text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Card className="flex flex-col items-center gap-2 p-3">
        {uri ? (
          <img src={uri} alt="" className="h-[86px] w-[136px] rounded-[10px] object-cover" />
        ) : (
          <CnicCard side={side} width={136} />
        )}
        <span className="flex items-center gap-1 font-body text-caption font-bold text-ink">
          <Icon
            name={uri ? 'check' : 'camera'}
            size="s"
            color={uri ? 'var(--dh-success-fg)' : undefined}
          />
          {status}
        </span>
      </Card>
    </button>
  );
}

const CORNERS = [
  'top-3.5 left-3.5 border-r-0 border-b-0',
  'top-3.5 right-3.5 border-l-0 border-b-0',
  'bottom-3.5 left-3.5 border-r-0 border-t-0',
  'bottom-3.5 right-3.5 border-l-0 border-t-0',
] as const;

/** Dark scan area with four white corner marks (document and bag scans). */
export function ScanFrame({ children, height = 360 }: { children?: ReactNode; height?: number }) {
  return (
    <div
      className="relative overflow-hidden rounded-[36px] bg-[radial-gradient(circle_at_50%_40%,#2B4AA8,#0B1533)]"
      style={{ height }}
    >
      {children}
      {CORNERS.map((corner) => (
        <span
          key={corner}
          aria-hidden="true"
          className={`pointer-events-none absolute size-10 rounded-[6px] border-[3px] border-white ${corner}`}
        />
      ))}
    </div>
  );
}
