'use client';

import { useSyncExternalStore } from 'react';

// Wide enough (Tailwind 2xl) for the side menu, the form and a pinned live preview side by side
const WIDE_QUERY = '(min-width: 1536px)';

const subscribe = (callback: () => void): (() => void) => {
  const mediaQuery = window.matchMedia(WIDE_QUERY);
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
};

const getSnapshot = (): boolean => window.matchMedia(WIDE_QUERY).matches;

// The server cannot know the screen: it renders the narrow layout and the client corrects it
const getServerSnapshot = (): boolean => false;

// True on screens wide enough to pin the site preview beside the settings form
export const useIsWideScreen = (): boolean => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
