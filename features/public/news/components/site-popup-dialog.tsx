'use client';

import { useState, type JSX } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { SitePopupDialogProps } from '@/features/protected/announcements/types';
import { POPUP_MAX_WIDTH, popupFrameStyles, popupLayoutOf } from '@/lib/site-popup';
import { SitePopupBody } from './site-popup-body';

// The home pop-up as a real modal (ESC closes, focus stays inside, the page behind is inert): one announcement at a
// time, a carousel with ←/→ when there are several. Used by the home page and by the full-screen test of Anuncios
export const SitePopupDialog = ({ open, items, popupStyle, onClose }: SitePopupDialogProps): JSX.Element | null => {
  const [index, setIndex] = useState(0);
  if (items.length === 0) return null;
  const position = Math.min(index, items.length - 1);
  const item = items[position];
  const layout = popupLayoutOf(popupStyle, { kind: item.kind, hasCover: Boolean(item.coverUrl) });
  const frame = popupFrameStyles(popupStyle);
  const many = items.length > 1;
  const go = (step: number): void => setIndex((current) => (current + step + items.length) % items.length);

  return (
    <Dialog open={open} onOpenChange={(next): void => (next ? undefined : onClose())}>
      <DialogContent
        // Original classes stay; a configured look only adds inline styles and the template's width
        className="max-h-[92svh] gap-0 overflow-y-auto p-0 sm:max-w-2xl lg:max-w-3xl"
        style={frame ? { ...frame.panel, maxWidth: `min(calc(100% - 2rem), ${POPUP_MAX_WIDTH[layout]}px)` } : undefined}
        overlayStyle={frame?.overlay}
        onKeyDown={(event): void => {
          if (!many) return;
          if (event.key === 'ArrowRight') go(1);
          if (event.key === 'ArrowLeft') go(-1);
        }}
      >
        <SitePopupBody item={item} layout={layout} index={position} count={items.length} onSelect={setIndex} onClose={onClose} Title={DialogTitle} Description={DialogDescription} />
      </DialogContent>
    </Dialog>
  );
};
