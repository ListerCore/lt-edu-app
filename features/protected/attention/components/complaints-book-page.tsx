'use client';

import type { JSX } from 'react';
import { Download, FilterX, LoaderCircle } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { AcademicPage, LoadError, PageSkeleton, SelectField, StatusPill } from '@/features/protected/academic/components/academic-ui';
import { items } from '@/features/protected/academic/data/academic-data';
import { complaintDueLabels, complaintKindLabels, complaintStatusLabels, formatCivil, formatInstant, termLabel } from '../data/attention-data';
import { useComplaintsBookPage } from '../hooks/use-complaints-book-page';
import type { ComplaintDue, SummaryTileProps } from '../types';
import { ComplaintDialog } from './complaint-dialog';

const toneClass: Record<SummaryTileProps['tone'], string> = {
  neutral: 'text-foreground',
  warning: 'text-warning',
  danger: 'text-destructive',
};

// One counter of the book's header; a dash while the counters load or when they could not be read
const SummaryTile = ({ label, value, tone }: SummaryTileProps): JSX.Element => (
  <div className="rounded-xl border border-border bg-background px-4 py-3">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className={`mt-1 text-2xl font-semibold tabular-nums ${value ? toneClass[tone] : 'text-foreground'}`}>{value ?? '—'}</dd>
  </div>
);

// Atención al público › Libro de Reclamaciones: every sheet filed from the site, its legal term (15 business days)
// and its official answer, which is mailed to the consumer. The book of a year can be exported as CSV
export const ComplaintsBookPage = (): JSX.Element => {
  const { list, summary, years, exporting, selected, open, close, changed } = useComplaintsBookPage();
  const { filters } = list;
  const exportYear = filters.year || years[0];

  return (
    <AcademicPage
      titleId="complaints-book-title"
      title="Libro de Reclamaciones"
      description="Hojas registradas desde el sitio web. La institución debe responder cada una en un plazo de 15 días hábiles; la respuesta se envía al correo del consumidor."
      context={null}
      actions={
        <button type="button" className="btn-alt" onClick={(): void => exporting.exportYear(exportYear)} disabled={exporting.isPending || !exportYear}>
          <MorphIcon icon={exporting.isPending ? LoaderCircle : Download} size={16} className={exporting.isPending ? 'animate-spin' : undefined} />
          {exportYear ? `Exportar ${exportYear} (CSV)` : 'Exportar (CSV)'}
        </button>
      }
    >
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <SummaryTile label="Pendientes de respuesta" value={summary?.pendingComplaints ?? null} tone="neutral" />
        <SummaryTile label="Por vencer (3 días hábiles)" value={summary?.dueSoonComplaints ?? null} tone="warning" />
        <SummaryTile label="Vencidas" value={summary?.overdueComplaints ?? null} tone="danger" />
      </dl>

      <div className="mt-6 flex flex-wrap items-end gap-3">
        <div className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-40">
          <span id="complaints-year-label">Año</span>
          <SelectField id="complaints-year" value={filters.year} options={[{ value: '', label: 'Todos los años' }, ...years.map((y) => ({ value: y, label: y }))]} onChange={(v): void => list.setFilter('year', v)} />
        </div>
        <div className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-48">
          <span id="complaints-status-label">Estado</span>
          <SelectField id="complaints-status" value={filters.status} options={[{ value: '', label: 'Todos los estados' }, ...items(complaintStatusLabels)]} onChange={(v): void => list.setFilter('status', v)} />
        </div>
        <div className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-60">
          <span id="complaints-due-label">Plazo</span>
          <SelectField id="complaints-due" value={filters.due} options={items(complaintDueLabels)} onChange={(v): void => list.setFilter('due', v as ComplaintDue)} />
        </div>
        {list.isFiltered && (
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
          <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">{list.isFiltered ? 'No hay hojas con esos filtros.' : 'El libro aún no tiene hojas registradas.'}</p>
        ) : (
          <ul className="space-y-2">
            {list.items.map((c) => {
              const term = termLabel(c.status, c.businessDaysLeft);
              return (
                <li key={c.id}>
                  <button type="button" onClick={(): void => open(c)} className="grid w-full gap-2 rounded-xl border border-border bg-background px-4 py-3 text-left transition-colors hover:bg-surface sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-medium text-foreground">{c.code}</span>
                        <StatusPill className="bg-secondary text-foreground">{complaintKindLabels[c.kind] ?? c.kind}</StatusPill>
                        <StatusPill className={term.className}>{term.label}</StatusPill>
                      </span>
                      <span className="mt-1 block truncate text-sm text-muted-foreground">
                        {c.fullName} · {c.serviceDescription}
                      </span>
                    </span>
                    <span className="flex flex-col text-xs whitespace-nowrap text-muted-foreground tabular-nums sm:items-end">
                      <time>{formatInstant(c.filedAt)}</time>
                      {c.status === 'pending' && <span>Vence el {formatCivil(c.dueOn)}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {list.hasMore && !list.isLoading && (
          <div className="mt-6 flex justify-center">
            <button type="button" className="btn-alt" onClick={list.loadMore} disabled={list.isLoadingMore}>
              {list.isLoadingMore ? 'Cargando…' : 'Ver hojas anteriores'}
            </button>
          </div>
        )}
      </div>

      {selected && <ComplaintDialog key={selected.id} complaint={selected} onClose={close} onChanged={changed} />}
    </AcademicPage>
  );
};
