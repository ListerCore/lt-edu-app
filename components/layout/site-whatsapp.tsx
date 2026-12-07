'use client';

import type { JSX } from 'react';
import { useSite } from '@/components/providers/site';
import { SocialDock } from './social-dock';
import { WhatsAppButton } from './whatsapp-button';

// Floating buttons of the deployment's site: the WhatsApp chat (only with a number) and, above it, the institution's
// social profiles (only the ones it saved)
export const SiteWhatsApp = (): JSX.Element => {
  const { whatsapp, brand } = useSite();
  const social = brand?.social ?? [];
  return (
    <>
      {social.length > 0 && <SocialDock links={social} raised={Boolean(whatsapp.number)} />}
      {whatsapp.number && <WhatsAppButton number={whatsapp.number} message={whatsapp.message} vivid={brand?.design.style === 'vivid'} />}
    </>
  );
};
