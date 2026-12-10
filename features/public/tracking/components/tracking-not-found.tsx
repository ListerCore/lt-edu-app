import Link from 'next/link';
import type { JSX } from 'react';
import { ArrowLeft, SearchX } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';

// 404 of /seguimiento/[code]: the code has the wrong shape or no document carries it. Says so plainly, without
// hinting whether a similar code exists
export const TrackingNotFound = (): JSX.Element => (
  <section aria-labelledby="tracking-not-found-title" className="mx-auto max-w-3xl px-6 pt-10 pb-20 md:px-8 md:pt-14 md:pb-28">
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-surface p-6 md:p-8">
      <span className="flex size-10 items-center justify-center rounded-md bg-destructive/10 text-destructive">
        <MorphIcon icon={SearchX} size={20} />
      </span>
      <h1 id="tracking-not-found-title" className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
        No encontramos un documento con ese código
      </h1>
      <p className="max-w-xl text-base leading-7 text-muted-foreground">Revisa que copiaste completo el código de seguimiento: son 12 letras y números al final del enlace de la línea «Seguimiento». Si coincide y aun así no aparece, el documento no fue emitido por esta plataforma.</p>
      <Link href="/seguimiento" className="btn-brand mt-2">
        <MorphIcon icon={ArrowLeft} size={16} />
        Buscar otro código
      </Link>
    </div>
  </section>
);
