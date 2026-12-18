import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}
const readClient = (): boolean => window.matchMedia(QUERY).matches;
// The server cannot know the setting; hydration starts from "full motion"
// and React re-renders straight after with the real value, without a mismatch.
const readServer = (): boolean => false;

/** True when the visitor asked the system for less motion. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, readClient, readServer);
}
