'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { getSessionWorkspaceAction } from '../actions/get-session-workspace';
import type { SessionWorkspace } from '../types';

// One answer per tab, shared by every component (the header, the sidebar, guards, pages…)
let state: { loaded: boolean; session: SessionWorkspace | null } = { loaded: false, session: null };
let requested = false;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const load = (): void => {
  if (requested) return;
  requested = true;
  void getSessionWorkspaceAction()
    .catch(() => null)
    .then((session) => {
      state = { loaded: true, session };
      listeners.forEach((listener) => listener());
    });
};

// Reads the session again (after the person switches the role they work as)
export const reloadSessionWorkspace = (): void => {
  requested = false;
  load();
};

const SERVER_STATE = { loaded: false, session: null };

// The real session of the panel (getSessionWorkspaceAction), read once per tab
export const useSessionWorkspace = (): { loaded: boolean; session: SessionWorkspace | null } => {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
  useEffect(load, []);
  return snapshot;
};
