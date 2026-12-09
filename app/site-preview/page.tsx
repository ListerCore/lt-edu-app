import type { Metadata } from 'next';
import { Suspense, type JSX } from 'react';
import { SLUG_PATTERN } from '@/features/protected/academic/data/academic-data';
import { SitePreviewCanvas } from '@/features/protected/settings/components/site-preview-canvas';
import { getPublicNews } from '@/features/public/news/lib/news';
import { siteInstitution } from '@/lib/site-institution';
import { getSiteState } from '@/lib/site-server';

// A working view of the panel, never a page to index or share
export const metadata: Metadata = { title: 'Vista previa del sitio', robots: { index: false, follow: false } };

// Reads the institution from ?slug= (the one the panel edits; this deployment's by default) and its published site
const Preview = async ({ searchParams }: PageProps<'/site-preview'>): Promise<JSX.Element> => {
  const { slug } = await searchParams;
  const deployment = siteInstitution();
  const institution = typeof slug === 'string' && SLUG_PATTERN.test(slug) ? slug : deployment;
  const { config, context } = await getSiteState(institution);
  // The news headline of the announcement bar only exists for this deployment's institution
  let latestNews: { title: string; slug: string } | null = null;
  if (institution === deployment) {
    const news = await getPublicNews();
    latestNews = news.ok && news.items.length > 0 ? { title: news.items[0].title, slug: news.items[0].slug } : null;
  }
  return <SitePreviewCanvas published={config} context={context} institution={institution} latestNews={latestNews} />;
};

// Live preview of Configuración › Sitio web (shown in the panel's iframe): the real public home drawn from the unsaved
// form. Outside app/(public) because its layout reads the published site on the server; this page swaps it for the draft
const Page = (props: PageProps<'/site-preview'>): JSX.Element => (
  <Suspense fallback={null}>
    <Preview {...props} />
  </Suspense>
);

export default Page;
