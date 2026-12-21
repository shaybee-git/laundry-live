import { useTheme } from '@dhulai/ui';
import { STORAGE_KEYS, storage } from '@/lib/storage';

/**
 * Rider screens are night-friendly dark in the design. The first time a rider
 * signs in on a phone left on "System", switch to Dark once; the rider can
 * change it in Profile and the choice is kept.
 */
export function useRiderDarkDefault() {
  const { preference, setPreference } = useTheme();
  return () => {
    const s = storage();
    if (s.getBoolean(STORAGE_KEYS.darkDefaulted)) return;
    s.set(STORAGE_KEYS.darkDefaulted, true);
    if (preference === 'system') setPreference('dark');
  };
}
