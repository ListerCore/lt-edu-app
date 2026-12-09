'use client';

import { useRef, type JSX } from 'react';
import { Upload } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cn } from '@/lib/utils';
import { SITE_SECTION_IMAGE_TYPES, useSiteSectionImage } from '../hooks/use-site-section-image';

interface SiteImageUploadButtonProps {
  // What the picture is, for the accessible name ("logo", "imagen del elemento 1")
  label: string;
  disabled?: boolean;
  // Longest side kept after optimizing; logos need far less than full-width photos
  maxDimension?: number;
  className?: string;
  // Receives the public https address of the uploaded WebP, ready for a URL field
  onUploaded: (url: string) => void;
}

// "Subir imagen" button that sits next to any URL-only image field (logo, cover slides, video posters). The picture
// is optimized to WebP in the browser, stored by lt-edu-api and its address written into the field; pasting a
// Cloudinary or other https address by hand keeps working
export const SiteImageUploadButton = ({ label, disabled, maxDimension, className, onUploaded }: SiteImageUploadButtonProps): JSX.Element => {
  const input = useRef<HTMLInputElement>(null);
  const { isPending, uploadAsUrl } = useSiteSectionImage();
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={SITE_SECTION_IMAGE_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e): void => {
          const file = e.target.files?.[0];
          // Cleared so choosing the same file again still fires
          e.target.value = '';
          if (file) uploadAsUrl(file, onUploaded, { maxDimension });
        }}
      />
      <button
        type="button"
        className={cn('btn-alt h-10 shrink-0 px-3 text-sm', className)}
        disabled={disabled || isPending}
        onClick={(): void => input.current?.click()}
        aria-label={`Subir ${label} desde tu computadora (se optimiza a WebP)`}
        title="Sube una imagen: se convierte a WebP y se reduce su peso sin perder calidad"
      >
        <MorphIcon icon={Upload} size={15} />
        {isPending ? 'Optimizando…' : 'Subir imagen'}
      </button>
    </>
  );
};
