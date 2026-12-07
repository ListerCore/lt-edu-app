import type { SocialKey, SocialLink, SocialNetwork } from './types';

// Social networks of an institution's site (Configuración › Sitio web › Redes sociales), in the order their buttons
// show. Shared by the public site and the panel; the API checks the same domains (see lt-edu-api SiteSocialHosts)
export const SOCIAL_NETWORKS: SocialNetwork[] = [
  { key: 'facebookUrl', label: 'Facebook', icon: '/icons/facebook-icon.svg', hosts: ['facebook.com', 'fb.com', 'fb.me'], placeholder: 'https://www.facebook.com/…' },
  { key: 'instagramUrl', label: 'Instagram', icon: '/icons/instagram-icon.svg', hosts: ['instagram.com'], placeholder: 'https://www.instagram.com/…' },
  { key: 'youtubeUrl', label: 'YouTube', icon: '/icons/youtube-icon.svg', hosts: ['youtube.com', 'youtu.be'], placeholder: 'https://www.youtube.com/@…' },
  { key: 'tiktokUrl', label: 'TikTok', icon: '/icons/tiktok-icon.svg', hosts: ['tiktok.com'], placeholder: 'https://www.tiktok.com/@…' },
];

// Whether the address is https and belongs to that network
export const isSocialUrl = (network: SocialNetwork, value: string): boolean => {
  try {
    const { protocol, hostname } = new URL(value);
    return protocol === 'https:' && network.hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
};

// The networks with a saved address
export const socialLinksOf = (site: Record<SocialKey, string>): SocialLink[] => SOCIAL_NETWORKS.flatMap((network) => (isSocialUrl(network, site[network.key]) ? [{ label: network.label, icon: network.icon, url: site[network.key] }] : []));
