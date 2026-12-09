import type { Metadata, Viewport } from 'next';
import { Geist_Mono, Inter } from 'next/font/google';
import type { JSX, ReactNode } from 'react';
import './globals.css';
import { AppProviders } from '@/components/providers/providers';
import { ThemeScript } from '@/components/providers/theme-script';
import { brandThemeCss, cloudinarySized } from '@/lib/brand';
import { stripHighlightMarkers } from '@/lib/highlight-text';
import { getSite } from '@/lib/site-server';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

// Site-wide defaults from the deployment's site (platform brand, or the institution's once it saved one); pages
// override title/description as they are added. The tab icon is the institution's logo when it has one
export const generateMetadata = async (): Promise<Metadata> => {
  const site = await getSite();
  const logo = site.brand?.logoUrl;
  const png = (size: number): string => (logo ? cloudinarySized(logo, size).replace(',f_auto,', ',f_png,') : '');
  // The *asterisks* that color words on the page never reach the tab title nor the search snippet
  const name = stripHighlightMarkers(site.name);
  return {
    title: { default: `${name} | ${stripHighlightMarkers(site.tagline)}`, template: `%s | ${name}` },
    description: stripHighlightMarkers(site.description),
    icons: logo
      ? { icon: [{ url: png(32), sizes: '32x32', type: 'image/png' }, { url: png(192), sizes: '192x192', type: 'image/png' }], apple: { url: png(180), sizes: '180x180' } }
      : { icon: { url: '/icon.png', type: 'image/png' }, apple: '/apple-icon.png' },
  };
};

// Browser chrome follows the page background in each scheme
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#17120f' },
  ],
  colorScheme: 'light dark',
};

interface RootLayoutProps {
  children: ReactNode;
}

// Root shell: fonts, pre-hydration theme script, the brand colors of the deployment's site and client providers
const RootLayout = async ({ children }: RootLayoutProps): Promise<JSX.Element> => {
  const site = await getSite();
  const brandCss = brandThemeCss(site.brand);
  return (
    <html lang="es" className={`${inter.variable} ${geistMono.variable} h-full`} suppressHydrationWarning>
      <head>
        <ThemeScript />
        {/* Generated from validated #rrggbb colors only (brandThemeCss), never from free text */}
        {brandCss && <style id="brand-theme" dangerouslySetInnerHTML={{ __html: brandCss }} />}
      </head>
      <body className="flex min-h-full flex-col">
        <AppProviders site={site}>{children}</AppProviders>
      </body>
    </html>
  );
};

export default RootLayout;
