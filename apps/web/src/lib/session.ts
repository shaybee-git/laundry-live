'use client';

import { useSyncExternalStore } from 'react';
import { SESSION_COOKIES } from '@/constants/session';

/**
 * Who is signed in on this browser, while the API is mocked (Phase 5). The
 * cookies hold only a mock ID, never a token, so the proxy can guard routes.
 * Phase 6 replaces them with HttpOnly, Secure session cookies set by the API.
 */
export type SessionKind = keyof typeof SESSION_COOKIES;

const listeners = new Set<() => void>();

function readCookie(name: string): string | null {
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

export function getSessionId(kind: SessionKind): string | null {
  if (typeof document === 'undefined') return null;
  return readCookie(SESSION_COOKIES[kind]);
}

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Strict${secure}`;
}

export function startSession(kind: SessionKind, id: string): void {
  // Admin sessions are shorter (CLAUDE.md §0.2): 8 hours against 30 days.
  writeCookie(SESSION_COOKIES[kind], id, kind === 'admin' ? 8 * 3600 : 30 * 86400);
  listeners.forEach((listener) => listener());
}

export function endSession(kind: SessionKind): void {
  writeCookie(SESSION_COOKIES[kind], '', 0);
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The signed-in mock ID for this part of the site, or null. */
export function useSessionId(kind: SessionKind): string | null {
  return useSyncExternalStore(
    subscribe,
    () => getSessionId(kind),
    () => null,
  );
}
