'use client';

import { Icon } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useTheme } from '@/providers/theme-provider';

/**
 * Sun / moon button: flips between light and dark (prototype top bars). The
 * icon follows the `.dark` class in CSS, so server and browser HTML match.
 */
export function ThemeToggle({ label }: { label?: string }) {
  const t = useTranslations();
  const { setPreference } = useTheme();
  const toggle = () =>
    setPreference(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
  return (
    <button
      type="button"
      aria-label={label ?? t('web.nav.theme')}
      onClick={toggle}
      className="glass-control bg-(--dh-c-icon-button-fill) shadow-(--dh-c-icon-button-shadow) relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-transform duration-140 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.92]"
    >
      <span className="dark:hidden">
        <Icon name="sun" />
      </span>
      <span className="hidden dark:inline-flex">
        <Icon name="moon" />
      </span>
    </button>
  );
}
