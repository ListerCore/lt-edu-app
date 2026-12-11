import type { Site } from '@/lib/api/grpc/gen/ltedu/institution/v1/institution';
import { SITE_MEDIA_NAME } from '@/lib/site-sections';
import type { SiteSectionsContent } from '@/lib/types';
import { siteDesignPayloadOf } from './site-design-payload';
import { siteDraftOf } from './site-draft';
import type { SiteValues } from '../types';

// An uploaded image lives in one institution's folder and is removed when that site stops using it, so a template
// only keeps https images (Cloudinary…); uploaded ones are left empty
const keepImage = (url: string | undefined): string => (url && SITE_MEDIA_NAME.test(url.trim()) ? '' : (url ?? ''));

// The home blocks without uploaded images
const sectionsWithoutUploads = (sections: SiteSectionsContent): SiteSectionsContent => Object.fromEntries(Object.entries(sections).map(([key, sec]) => [key, typeof sec === 'object' && sec && 'items' in sec ? { ...sec, imageUrl: keepImage(sec.imageUrl), items: sec.items.map((it) => ({ ...it, imageUrl: keepImage(it.imageUrl) })) } : sec])) as unknown as SiteSectionsContent;

// How many uploaded images (blocks and "Nosotros") a template made from these values leaves out, to warn before saving
export const uploadedImageCountOf = (v: SiteValues): number => {
  const about = v.design.about;
  const urls = [...Object.values(v.sections).flatMap((sec) => (typeof sec === 'object' && sec && 'items' in sec ? [sec.imageUrl, ...sec.items.map((it) => it.imageUrl)] : [])), ...(about ? [about.imageUrl, ...about.peopleImages, ...about.sections.flatMap((s) => [s.imageUrl, ...s.items.map((it) => it.imageUrl)])] : [])];
  return urls.filter((u) => Boolean(u && SITE_MEDIA_NAME.test(u.trim()))).length;
};

// The design as a template keeps it: everything the platform designs (colors, cover, blocks, "Nosotros", notices, look)
// and nothing of the institution (name, tagline, description, logo, contact, social profiles, uploaded images)
const templateValuesOf = (v: SiteValues): SiteValues => {
  const about = v.design.about;
  return {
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
    design: about
      ? {
          ...v.design,
          about: {
            ...about,
            imageUrl: keepImage(about.imageUrl),
            peopleImages: about.peopleImages.map(keepImage).filter(Boolean),
            sections: about.sections.map((s) => ({ ...s, imageUrl: keepImage(s.imageUrl), items: s.items.map((it) => ({ ...it, imageUrl: keepImage(it.imageUrl) })) })),
          },
        }
      : v.design,
  };
};

// The Site message a template is sent as: the same shape Guardar sends (siteDraftOf + design payload), cleaned of the
// institution's own data. The cover image and video are never part of it
export const siteTemplatePayloadOf = (v: SiteValues): Site => {
  const clean = templateValuesOf(v);
  return { ...siteDraftOf(clean), design: siteDesignPayloadOf(clean.design), heroImage: '', heroVideo: '', updatedByName: '', updatedAt: '' };
};
