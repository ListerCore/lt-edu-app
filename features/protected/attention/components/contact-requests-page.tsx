'use client';

import type { JSX } from 'react';
import { FilterX } from 'lucide';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { AcademicPage, LoadError, PageSkeleton, SelectField, StatusPill, controlClassName } from '@/features/protected/academic/components/academic-ui';
import { items } from '@/features/protected/academic/data/academic-data';
import { contactStatusClass, contactStatusLabels, contactTopicLabels, formatInstant } from '../data/attention-data';
import { useContactRequestsPage } from '../hooks/use-contact-requests-page';
import { ContactRequestDialog } from './contact-request-dialog';

// Atención al público › Consultas: what visitors send from the site's contact form. Secretaría and dirección follow
// each one up and leave its state; the answer itself goes by mail or phone
export const ContactRequestsPage = (): JSX.Element => {
  const { list, newCount, selected, open, close, saved } = useContactRequestsPage();
  const { filters, isFiltered: filtered } = list;

  return (
    <AcademicPage titleId="contact-requests-title" title="Consultas" description="Mensajes del formulario de contacto del sitio web. Cada persona recibió un acuse por correo; respóndele por correo o teléfono y deja aquí el estado." context={null}>
      {newCount > 0 && <p className="mb-6 rounded-lg bg-brand-soft px-4 py-3 text-sm text-brand">{newCount === 1 ? 'Hay 1 consulta nueva sin atender.' : `Hay ${newCount} consultas nuevas sin atender.`}</p>}

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-48">
          <span id="contact-status-label">Estado</span>
          <SelectField id="contact-status" value={filters.status} options={[{ value: '', label: 'Todos los estados' }, ...items(contactStatusLabels)]} onChange={(v): void => list.setFilter('status', v)} />
        </div>
        <div className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-48">
          <span id="contact-topic-label">Motivo</span>
          <SelectField id="contact-topic" value={filters.topic} options={[{ value: '', label: 'Todos los motivos' }, ...items(contactTopicLabels)]} onChange={(v): void => list.setFilter('topic', v)} />
        </div>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Desde
          <Input type="date" value={filters.from} max={filters.to || undefined} onChange={(e): void => list.setFilter('from', e.target.value)} className={`${controlClassName} sm:w-44`} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Hasta
          <Input type="date" value={filters.to} min={filters.from || undefined} onChange={(e): void => list.setFilter('to', e.target.value)} className={`${controlClassName} sm:w-44`} />
        </label>
        {filtered && (
          <button type="button" className="btn-alt h-10" onClick={list.clearFilters}>
            <MorphIcon icon={FilterX} size={16} />
            Quitar filtros
          </button>
        )}
      </div>

      <div className="mt-6">
        {list.error ? (
          <LoadError message={list.error} onRetry={list.reload} />
        ) : list.isLoading ? (
          <PageSkeleton />
        ) : list.items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">{filtered ? 'No hay consultas con esos filtros.' : 'Aún no llegan consultas del sitio web.'}</p>
        ) : (
          <ul className="space-y-2">
            {list.items.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={(): void => open(r)} className="grid w-full gap-2 rounded-xl border border-border bg-background px-4 py-3 text-left transition-colors hover:bg-surface sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-foreground">{r.fullName}</span>
                      <StatusPill className={contactStatusClass[r.status] ?? contactStatusClass.archived}>{contactStatusLabels[r.status as keyof typeof contactStatusLabels] ?? r.status}</StatusPill>
                    </span>
                    <span className="mt-1 block truncate text-sm text-muted-foreground">
                      {contactTopicLabels[r.topic] ?? r.topic} · {r.message}
                    </span>
                  </span>
                  <time className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">{formatInstant(r.createdAt)}</time>
                </button>
              </li>
            ))}
          </ul>
        )}
        {list.hasMore && !list.isLoading && (
          <div className="mt-6 flex justify-center">
            <button type="button" className="btn-alt" onClick={list.loadMore} disabled={list.isLoadingMore}>
              {list.isLoadingMore ? 'Cargando…' : 'Ver consultas anteriores'}
            </button>
          </div>
        )}
      </div>

      {selected && <ContactRequestDialog key={selected.id} request={selected} onClose={close} onSaved={saved} />}
    </AcademicPage>
  );
};
