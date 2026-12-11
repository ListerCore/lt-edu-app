import type { Site } from '@/lib/api/grpc/gen/ltedu/institution/v1/institution';
import type { SiteAboutItem, SiteAboutPage } from '@/lib/site-about';
import { SITE_MEDIA_NAME } from '@/lib/site-sections';
import type { SiteSectionsContent } from '@/lib/types';
import { siteDesignPayloadOf } from './site-design-payload';
import { siteDraftOf } from './site-draft';
import type { SiteValues } from '../types';

// An uploaded image lives in one institution's folder and is removed when that site stops using it, so a template
// only keeps https images (Cloudinary…); uploaded ones are left empty
const isUpload = (url: string | undefined): boolean => Boolean(url && SITE_MEDIA_NAME.test(url.trim()));
const keepImage = (url: string | undefined): string => (isUpload(url) ? '' : (url ?? ''));
const itemsWithoutUploads = (items: SiteAboutItem[]): SiteAboutItem[] => items.map((it) => ({ ...it, imageUrl: keepImage(it.imageUrl) }));

// The home blocks without uploaded images
const sectionsWithoutUploads = (sections: SiteSectionsContent): SiteSectionsContent => Object.fromEntries(Object.entries(sections).map(([key, sec]) => [key, typeof sec === 'object' && sec && 'items' in sec ? { ...sec, imageUrl: keepImage(sec.imageUrl), items: sec.items.map((it) => ({ ...it, imageUrl: keepImage(it.imageUrl) })) } : sec])) as unknown as SiteSectionsContent;

// The "Nosotros" page without uploaded images: cover, round photos, chips, bar buttons, blocks and their cards (the API
// drops the same ones)
const aboutWithoutUploads = (about: SiteAboutPage): SiteAboutPage => ({
  ...about,
  imageUrl: keepImage(about.imageUrl),
  peopleImages: about.peopleImages.map(keepImage).filter(Boolean),
  stats: itemsWithoutUploads(about.stats),
  subnavActions: itemsWithoutUploads(about.subnavActions),
  sections: about.sections.map((s) => ({ ...s, imageUrl: keepImage(s.imageUrl), items: itemsWithoutUploads(s.items), sideItems: itemsWithoutUploads(s.sideItems) })),
});

// Every image address of the "Nosotros" page
const aboutImagesOf = (about: SiteAboutPage): string[] => [about.imageUrl, ...about.peopleImages, ...about.stats.map((it) => it.imageUrl), ...about.subnavActions.map((it) => it.imageUrl), ...about.sections.flatMap((s) => [s.imageUrl, ...s.items.map((it) => it.imageUrl), ...s.sideItems.map((it) => it.imageUrl)])];

// How many uploaded images (blocks and "Nosotros") a template made from these values leaves out, to warn before saving
export const uploadedImageCountOf = (v: SiteValues): number => {
  const about = v.design.about;
  const urls = [...Object.values(v.sections).flatMap((sec) => (typeof sec === 'object' && sec && 'items' in sec ? [sec.imageUrl, ...sec.items.map((it) => it.imageUrl)] : [])), ...(about ? aboutImagesOf(about) : [])];
  return urls.filter(isUpload).length;
};

// The design as a template keeps it: everything the platform designs (colors, cover, blocks, "Nosotros", notices, look)
// and nothing of the institution (name, tagline, description, logo, contact, social profiles, uploaded images)
const templateValuesOf = (v: SiteValues): SiteValues => ({
  ...v,
  displayName: '',
  tagline: '',
  description: '',
  logoUrl: '',
  phone: '',
  whatsappNumber: '',
  whatsappMessage: '',
  emailInfo: '',
  emailSupport: '',
  emailPrivacy: '',
  address: '',
  city: '',
  mapsUrl: '',
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  tiktokUrl: '',
  sections: sectionsWithoutUploads(v.sections),
  design: v.design.about ? { ...v.design, about: aboutWithoutUploads(v.design.about) } : v.design,
});

// The Site message a template is sent as: the same shape Guardar sends (siteDraftOf + design payload), cleaned of the
// institution's own data. The cover image and video are never part of it
export const siteTemplatePayloadOf = (v: SiteValues): Site => {
  const clean = templateValuesOf(v);
  return { ...siteDraftOf(clean), design: siteDesignPayloadOf(clean.design), heroImage: '', heroVideo: '', updatedByName: '', updatedAt: '' };
};
