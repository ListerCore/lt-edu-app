import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { NEWS_TAG, SLUG_PATTERN, sortAnnouncements } from '@/features/protected/announcements/data/announcements-data';
import { toAnnouncement } from '@/features/protected/announcements/lib/to-announcement';
import type { Announcement } from '@/features/protected/announcements/types';
import { announcementsRpc } from '@/lib/api/grpc/announcements';
import { siteInstitution } from '@/lib/site-institution';

export type NewsResult = { ok: true; items: Announcement[] } | { ok: false };
export type NewsItemResult = { ok: true; item: Announcement | null } | { ok: false };

// Public announcements over gRPC, cached for minutes and refreshed at once when the panel publishes (updateTag).
// A failure is returned (never thrown: that would break prerendering) and kept only for seconds, so an outage
// heals by itself
const fetchPublicNews = async (institution: string): Promise<NewsResult> => {
  'use cache';
  cacheTag(NEWS_TAG);
  const result = await announcementsRpc.listPublic(institution, { anonymous: true, timeoutMs: 5000 });
  if (!result.ok) {
    // Short, but still prerenderable: the public layout (announcement bar) reads this on every page, and the "seconds"
    // preset (expire under 5 minutes) is left out of prerenders, which breaks the build when it has no API (same rule
    // as lib/site-server.ts)
    cacheLife({ stale: 30, revalidate: 30, expire: 300 });
    console.warn('[news] lt-edu-api unavailable:', result.error.code);
    return { ok: false };
  }
  cacheLife('minutes');
  return { ok: true, items: sortAnnouncements(result.data.announcements.map(toAnnouncement)) };
};

// One public announcement, cached on its own key: item null when it does not exist or is internal
const fetchPublicNewsItem = async (slug: string): Promise<NewsItemResult> => {
  'use cache';
  cacheTag(NEWS_TAG);
  const result = await announcementsRpc.getPublic(slug, { anonymous: true, timeoutMs: 5000 });
  if (!result.ok && result.error.code !== 'not_found') {
    // Keep expire >= 300 so dynamic prerendering (/news/[slug]) does not drop this entry between cache warming and render
    cacheLife({ stale: 30, revalidate: 30, expire: 300 });
    console.warn('[news] lt-edu-api unavailable:', result.error.code);
    return { ok: false };
  }
  cacheLife('minutes');
  return { ok: true, item: result.ok && result.data.announcement ? toAnnouncement(result.data.announcement) : null };
};

export const getPublicNews = (): Promise<NewsResult> => fetchPublicNews(siteInstitution());

export const getPublicNewsItem = async (slug: string): Promise<NewsItemResult> => (SLUG_PATTERN.test(slug) ? fetchPublicNewsItem(slug) : { ok: true, item: null });

// Home modal: public announcements within their validity window. Short cache: windows open and close on their own
const fetchFeaturedNews = async (institution: string): Promise<NewsResult> => {
  'use cache';
  cacheTag(NEWS_TAG);
  const result = await announcementsRpc.listFeatured(institution, { anonymous: true, timeoutMs: 5000 });
  if (!result.ok) {
    cacheLife({ stale: 30, revalidate: 30, expire: 300 });
    return { ok: false };
  }
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  return { ok: true, items: result.data.announcements.map(toAnnouncement) };
};

export const getFeaturedNews = (): Promise<NewsResult> => fetchFeaturedNews(siteInstitution());
