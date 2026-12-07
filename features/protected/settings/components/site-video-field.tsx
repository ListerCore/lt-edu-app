'use client';

import { useRef, type JSX } from 'react';
import { Trash2, Upload } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { siteVideoPath } from '@/lib/brand';
import { SITE_VIDEO_TYPE, useSiteVideo } from '../hooks/use-site-video';

interface SiteVideoFieldProps {
  // File name of the stored video; empty without one
  heroVideo: string;
  canEdit: boolean;
  siteSaved: boolean;
  onDone: () => void;
}

// Cover video of the vivid style: preview and buttons to upload (replace) or remove it. Saved as soon as it is chosen
export const SiteVideoField = ({ heroVideo, canEdit, siteSaved, onDone }: SiteVideoFieldProps): JSX.Element => {
  const slug = useInstitutionSlug();
  const input = useRef<HTMLInputElement>(null);
  const { isPending, upload, remove } = useSiteVideo({ onDone });
  const enabled = canEdit && siteSaved && !isPending;

  return (
    <div className="space-y-3">
      {heroVideo && <video src={siteVideoPath(slug, heroVideo)} controls muted playsInline preload="metadata" aria-label="Video de portada actual" className="aspect-[16/7] w-full rounded-xl border border-border bg-black object-cover" />}
      {canEdit && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={input}
            type="file"
            accept={SITE_VIDEO_TYPE}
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
            {isPending ? 'Subiendo…' : heroVideo ? 'Cambiar video' : 'Subir video'}
          </button>
          {heroVideo && (
            <button type="button" className="btn-alt h-9 px-4 text-sm text-destructive" disabled={!enabled} onClick={remove}>
              <MorphIcon icon={Trash2} size={16} />
              Quitar
            </button>
          )}
          <p className="w-full text-xs leading-5 text-muted-foreground">MP4 horizontal de hasta 6 MB, de 10 a 15 segundos. Guarda antes los demás cambios: al subirlo, la página se recarga. Sube también una foto de portada, que se ve mientras carga el video.</p>
        </div>
      )}
    </div>
  );
};
