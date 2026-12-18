'use client';

import { KitPage } from '@dhulai/ui-web';
import { useTheme } from '@/providers/theme-provider';

/** The web UI kit, driven by the site's stored theme preference. */
export function KitView() {
  const { preference, setPreference } = useTheme();
  return <KitPage theme={preference} onThemeChange={setPreference} />;
}
