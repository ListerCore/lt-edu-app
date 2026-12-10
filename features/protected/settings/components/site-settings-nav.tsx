'use client';

import type { JSX } from 'react';
import Link from 'next/link';
import { Check, Info, LayoutList, Layers, Lock, Megaphone, Palette, Phone, Sparkles, Type } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cn } from '@/lib/utils';
import type { SiteSectionStatus, SiteSettingsNavItem, SiteSettingsNavProps, SiteSettingsSection, SiteSettingsView } from '../types';

// Pages of Configuración › Sitio web, grouped the way a visitor meets them on the public site
export const SITE_SETTINGS_SECTIONS: SiteSettingsNavItem[] = [
  { key: 'identity', label: 'Identidad', group: 'General', icon: Type },
  { key: 'contact', label: 'Contacto y redes', group: 'General', icon: Phone },
  { key: 'cover', label: 'Portada', group: 'Página de inicio', icon: Sparkles },
  { key: 'sections', label: 'Secciones', group: 'Página de inicio', icon: Layers },
  { key: 'about', label: 'Nosotros', group: 'Páginas', icon: Info, platformOnly: true },
  { key: 'notices', label: 'Avisos', group: 'Comunicación', icon: Megaphone, platformOnly: true },
  { key: 'appearance', label: 'Apariencia', group: 'Diseño', icon: Palette, platformOnly: true },
];

// Base route of the site settings; the summary lives here and every section one level below (/site/identity…)
export const SITE_SETTINGS_PATH = '/dashboard/settings/site';
export const siteSettingsHref = (view: SiteSettingsView): string => (view === 'summary' ? SITE_SETTINGS_PATH : `${SITE_SETTINGS_PATH}/${view}`);

// Label of a section, for messages that point to it ("Hay errores en …")
export const siteSectionLabel = (key: SiteSettingsSection): string => SITE_SETTINGS_SECTIONS.find((s) => s.key === key)?.label ?? key;

// Small mark at the end of a menu item; its text is read out to screen readers
const StatusMark = ({ status }: { status: SiteSectionStatus }): JSX.Element | null => {
  if (status === 'error') return <span className="size-2 rounded-full bg-destructive" role="img" aria-label="con errores" />;
  if (status === 'dirty') return <span className="size-2 rounded-full bg-amber-500" role="img" aria-label="cambios sin guardar" />;
  if (status === 'complete')
    return (
      <span className="text-success" role="img" aria-label="completo">
        <MorphIcon icon={Check} size={13} />
      </span>
    );
  return null;
};

// Side menu of the site settings: vertical list with group headings on desktop, a scrollable row on phones.
// Platform-only pages stay listed (locked) for dirección so they know the option exists and who owns it
export const SiteSettingsNav = ({ active, canDesign, statuses, onSelect, footer }: SiteSettingsNavProps): JSX.Element => {
  const groups = [...new Set(SITE_SETTINGS_SECTIONS.map((s) => s.group))];
  return (
    <nav aria-label="Secciones del sitio web" className="min-w-0 lg:sticky lg:top-[4.25rem]">
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
        {/* Landing page of the settings: what is done and what is still missing */}
        <Link
          href={siteSettingsHref('summary')}
          scroll={false}
          aria-current={active === 'summary' ? 'page' : undefined}
          onClick={(): void => onSelect('summary')}
          className={cn(
            'inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
            active === 'summary' ? 'bg-brand-soft text-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
          )}
        >
          <MorphIcon icon={LayoutList} size={15} className={active === 'summary' ? 'text-brand' : undefined} />
          Resumen
        </Link>
        {groups.map((group) => (
          <div key={group} className="flex shrink-0 gap-1 lg:flex-col">
            <p className="hidden px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase lg:block">{group}</p>
            {SITE_SETTINGS_SECTIONS.filter((s) => s.group === group).map((item) => {
              const locked = Boolean(item.platformOnly && !canDesign);
              const isActive = active === item.key;
              const className = cn(
                'inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                isActive ? 'bg-brand-soft text-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              );
              // Locked pages only make sense in the full desktop menu; on phones they would crowd the row
              if (locked)
                return (
                  <span key={item.key} aria-disabled="true" title="Lo configura la plataforma" className={cn(className, 'hidden cursor-not-allowed opacity-60 hover:bg-transparent hover:text-muted-foreground lg:inline-flex')}>
                    <MorphIcon icon={item.icon} size={15} />
                    <span className="flex-1">{item.label}</span>
                    <MorphIcon icon={Lock} size={13} />
                    <span className="sr-only">(solo plataforma)</span>
                  </span>
                );
              return (
                // scroll={false}: the form keeps its place; onSelect brings the page top into view on phones
                <Link key={item.key} href={siteSettingsHref(item.key)} scroll={false} aria-current={isActive ? 'page' : undefined} onClick={(): void => onSelect(item.key)} className={className}>
                  <MorphIcon icon={item.icon} size={15} className={isActive ? 'text-brand' : undefined} />
                  <span className="flex-1">{item.label}</span>
                  <StatusMark status={statuses[item.key]} />
                </Link>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-4 hidden space-y-1 px-3 text-[11px] leading-5 text-muted-foreground lg:block">
        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" /> Sin guardar</span>
        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" /> Por corregir</span>
        <span className="flex items-center gap-1.5"><span className="text-success" aria-hidden="true"><MorphIcon icon={Check} size={11} /></span> Completo</span>
      </p>
      {footer && <div className="mt-4 hidden lg:block">{footer}</div>}
    </nav>
  );
};
