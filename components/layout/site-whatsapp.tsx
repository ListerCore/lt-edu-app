'use client';

import type { JSX } from 'react';
import { useSite } from '@/components/providers/site';
import { WhatsAppButton } from './whatsapp-button';

// Floating WhatsApp chat of the deployment's site; nothing when the site has no number
export const SiteWhatsApp = (): JSX.Element | null => {
  const { whatsapp } = useSite();
  return whatsapp.number ? <WhatsAppButton number={whatsapp.number} message={whatsapp.message} /> : null;
};
