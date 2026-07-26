'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { api, clearToken, getToken } from './api';

const listeners = new Set<() => void>();

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  for (const fn of listeners) fn();
}

export function useAuth() {
  // useSyncExternalStore keeps the server snapshot (null) separate from the
  // client's localStorage value, so hydration stays consistent without an effect.
  const token = useSyncExternalStore(
    subscribe,
    () => getToken(),
    () => null
  );

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    notify();
    return res;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    notify();
  }, []);

  return { token, authed: Boolean(token), login, logout };
}
