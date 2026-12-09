'use client';

import { useState, useSyncExternalStore, type JSX } from 'react';
import { isFeaturedAt, popupItemOf } from '@/features/protected/announcements/data/announcements-data';
import type { FeaturedAnnouncementsModalProps } from '@/features/protected/announcements/types';
import { SitePopupDialog } from './site-popup-dialog';

const SEEN_KEY = 'lt-edu-featured-seen';

// What was already shown in this tab: the same set of announcements does not pop up again until something changes
const readSeen = (): string | null => {
  try {
    return sessionStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
};
const writeSeen = (value: string): void => {
  try {
    sessionStorage.setItem(SEEN_KEY, value);
  } catch {
    // Blocked storage: it may show again on the next visit, which is harmless
  }
};

const noSubscription = (): (() => void) => () => undefined;

// Home modal: announcements within their validity window, newest first; a carousel when there is more than one.
// Each one has its button ("Ir" / "Continuar") to where it leads. Its look (template, corners, border, backdrop) comes
// from Configuración › Sitio web › Anuncios; without it the modal keeps its original look
export const FeaturedAnnouncementsModal = ({ announcements, popupStyle }: FeaturedAnnouncementsModalProps): JSX.Element | null => {
  // A cached list may still hold one whose window just ended: checked against the time the modal mounted
  const [mountedAt] = useState(() => Date.now());
  const items = announcements.filter((item) => isFeaturedAt(item, mountedAt));
  const signature = items.map(({ id, updatedAt }) => `${id}:${updatedAt}`).join('|');
  // On the server it reads as already seen, so the modal only opens in the browser (no hydration mismatch)
  const seen = useSyncExternalStore(noSubscription, readSeen, () => signature);
  const [dismissed, setDismissed] = useState(false);
  const open = items.length > 0 && !dismissed && seen !== signature;

  const close = (): void => {
    setDismissed(true);
    writeSeen(signature);
  };

  if (items.length === 0) return null;
  return <SitePopupDialog open={open} items={items.map(popupItemOf)} popupStyle={popupStyle} onClose={close} />;
};
