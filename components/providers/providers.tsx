'use client';

import './boneyard';
import type { JSX } from 'react';
import { SileoToaster } from './sileo';
import { SiteProvider } from './site';
import { ThemeProvider } from './theme';
import { TooltipProvider } from '@/components/ui/tooltip';
import type { AppProvidersProps } from './types';

// App-wide client providers: the deployment's site, theme, tooltips and toasts
const AppProviders = ({ children, site }: AppProvidersProps): JSX.Element => (
  <SiteProvider site={site}>
    <ThemeProvider>
      <TooltipProvider>
        {children}
        <SileoToaster />
      </TooltipProvider>
    </ThemeProvider>
  </SiteProvider>
);

export { AppProviders };
