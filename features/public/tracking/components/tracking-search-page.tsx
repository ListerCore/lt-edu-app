import Link from 'next/link';
import type { JSX } from 'react';
import { ChevronRight, QrCode } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { verifiableDocuments } from '../data/tracking-data';
import { TrackingSearchForm } from './tracking-search-form';

// /seguimiento: where to type the code of a printed document when the QR cannot be scanned. It verifies documents
// the institution issued; it does not follow requests or procedures
export const TrackingSearchPage = (): JSX.Element => (
  <section aria-labelledby="tracking-title">
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 pt-10 pb-20 md:px-8 md:pt-14 md:pb-28 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <nav aria-label="Ruta">
          <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <li>
              <Link href="/" className="transition-colors hover:text-brand">
                Inicio
              </Link>
            </li>
            <li aria-current="page" className="flex items-center gap-1.5 font-medium text-foreground">
              <MorphIcon icon={ChevronRight} size={14} />
              Verificar documento
            </li>
          </ol>
        </nav>

        <h1 id="tracking-title" className="mt-6 text-[clamp(2.25rem,4.5vw,3.25rem)] leading-[1.08] font-semibold tracking-tight text-balance text-foreground">
          ¿Tu documento es válido? <span className="text-gradient">Compruébalo.</span>
        </h1>
        <p className="mt-5 max-w-md text-lg leading-8 text-foreground/85">Escribe el código del documento que tienes en la mano. Verás si es la versión vigente, quién lo firmó y su historial de cambios.</p>

        <h2 className="mt-10 text-sm font-semibold text-foreground">Documentos que puedes verificar</h2>
        <ul className="mt-3 space-y-3">
          {verifiableDocuments.map(
            ({ icon, title, description }): JSX.Element => (
              <li key={title} className="flex gap-4 rounded-xl border border-border bg-surface p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                  <MorphIcon icon={icon} size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{title}</p>
                  <p className="mt-0.5 text-sm leading-6 text-muted-foreground">{description}</p>
                </div>
              </li>
            ),
          )}
        </ul>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">Esta página verifica documentos emitidos. No muestra el estado de solicitudes ni de trámites.</p>
      </div>

      <div className="self-start overflow-hidden rounded-2xl border border-border bg-background shadow-[0_24px_64px_-32px_rgb(0_0_0/0.3)] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-6 py-3 md:px-8">
          <span className="font-mono text-xs text-muted-foreground">Verificación · documentos</span>
          <span className="pill bg-brand-soft text-brand">
            <MorphIcon icon={QrCode} size={14} />
            ¿Tienes el QR? Escanéalo y llegas directo
          </span>
        </div>
        <TrackingSearchForm />
      </div>
    </div>
  </section>
);
