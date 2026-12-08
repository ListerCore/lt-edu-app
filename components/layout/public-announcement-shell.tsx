import type { JSX, ReactNode } from 'react';
import { getPublicNews } from '@/features/public/news/lib/news';
import { siteInstitution } from '@/lib/site-institution';
import { PublicAnnouncementShellClient } from './announcement-bar';

interface PublicAnnouncementShellServerProps {
  navbar: ReactNode;
  children: ReactNode;
}

// Server wrapper that reads the cached latest public news headline (NEWS_TAG) without breaking prerendering
export const PublicAnnouncementShell = async ({ navbar, children }: PublicAnnouncementShellServerProps): Promise<JSX.Element> => {
  const news = await getPublicNews();
  const latest = news.ok && news.items.length > 0 ? { title: news.items[0].title, slug: news.items[0].slug } : null;
  return (
    <PublicAnnouncementShellClient institutionSlug={siteInstitution()} latestNews={latest} navbar={navbar}>
      {children}
    </PublicAnnouncementShellClient>
  );
};
