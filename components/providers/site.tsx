'use client';

import { createContext, use, type JSX, type ReactNode } from 'react';
import { siteConfig } from '@/lib/site';
import type { SiteConfig } from '@/lib/types';

// The site of this deployment (lib/site-server.ts), read once by the root layout and handed to client components.
// Outside the provider (tests, isolated renders) it is the platform defaults
const SiteContext = createContext<SiteConfig>(siteConfig);

export const SiteProvider = ({ site, children }: { site: SiteConfig; children: ReactNode }): JSX.Element => <SiteContext value={site}>{children}</SiteContext>;

export const useSite = (): SiteConfig => use(SiteContext);
