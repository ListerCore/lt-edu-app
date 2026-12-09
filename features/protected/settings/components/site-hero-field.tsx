'use client';

import { useRef, type JSX } from 'react';
import { Trash2, Upload } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { siteHeroPath } from '@/lib/brand';
import { SITE_HERO_TYPES, useSiteHero } from '../hooks/use-site-hero';

interface SiteHeroFieldProps {
  // File name of the stored cover; empty without one
  heroImage: string;
  canEdit: boolean;
  // The cover hangs on a saved site: before the first Guardar there is nowhere to put it
  siteSaved: boolean;
  onDone: () => void;
}

// Cover image of the home: preview of the stored one and buttons to upload (replace) or remove it. It is saved on
// its own, as soon as it is chosen, in the platform's storage
export const SiteHeroField = ({ heroImage, canEdit, siteSaved, onDone }: SiteHeroFieldProps): JSX.Element => {
  const slug = useInstitutionSlug();
  const input = useRef<HTMLInputElement>(null);
  const { isPending, upload, remove } = useSiteHero({ onDone });
  const enabled = canEdit && siteSaved && !isPending;

  return (
    <div className="space-y-3">
      <div className="flex aspect-[16/7] items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-surface">
        {heroImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- the stored cover, relayed as is
          <img src={siteHeroPath(slug, heroImage)} alt="Portada actual" className="size-full object-cover" />
        ) : (
          <span className="px-4 text-center text-xs text-muted-foreground">Sin portada: la página de inicio muestra los colores y el logo</span>
        )}
      </div>
      {canEdit && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={input}
            type="file"
            accept={SITE_HERO_TYPES.join(',')}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e): void => {
              const file = e.target.files?.[0];
              // Cleared so choosing the same file again still fires
              e.target.value = '';
              if (file) upload(file);
            }}
          />
          <button type="button" className="btn-alt h-9 px-4 text-sm" disabled={!enabled} onClick={(): void => input.current?.click()}>
            <MorphIcon icon={Upload} size={16} />
            {isPending ? 'Subiendo…' : heroImage ? 'Cambiar portada' : 'Subir portada'}
          </button>
          {heroImage && (
            <button type="button" className="btn-alt h-9 px-4 text-sm text-destructive" disabled={!enabled} onClick={remove}>
              <MorphIcon icon={Trash2} size={16} />
              Quitar
            </button>
          )}
          <p className="w-full text-xs leading-5 text-muted-foreground">
            {siteSaved ? 'Foto horizontal sin textos encima, de cualquier peso: se convierte a WebP y se optimiza sin perder calidad. Se guarda al elegirla.' : 'Guarda primero el sitio web (botón «Guardar sitio web») y luego sube la portada.'}
          </p>
        </div>
      )}
    </div>
  );
};
