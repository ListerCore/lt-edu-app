'use client';

import type { FormEvent, JSX } from 'react';
import { LoaderCircle, Search } from 'lucide';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { useTrackingSearch } from '../hooks/use-tracking-search';
import type { TrackingSearchField } from '../types';

const controlClassName = 'h-11 w-full rounded-lg bg-background font-mono';

// Search form of /seguimiento: the tracking code (or the whole link of the seal) and, optionally, the printed
// verification code; state and validation live in useTrackingSearch
export const TrackingSearchForm = (): JSX.Element => {
  const { values, errors, isPending, setField, submit } = useTrackingSearch();

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    submit();
  };

  // aria wiring shared by both controls
  const describe = (field: TrackingSearchField, id: string): { 'aria-invalid': boolean; 'aria-describedby'?: string } => ({ 'aria-invalid': Boolean(errors[field]), 'aria-describedby': errors[field] ? `${id}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Verificar un documento" className="grid grid-cols-1 gap-6 p-6 md:p-8">
      <FormField id="tracking-code" label="Código de seguimiento" required error={errors.tracking} hint="12 letras y números, al final del enlace de la línea «Seguimiento». También puedes pegar el enlace completo.">
        <Input id="tracking-code" name="tracking" value={values.tracking} onChange={(event): void => setField('tracking', event.target.value)} placeholder="Ej. 7k2m9qhx4c8d" autoComplete="off" autoCapitalize="none" spellCheck={false} inputMode="text" className={controlClassName} {...describe('tracking', 'tracking-code')} />
      </FormField>

      <FormField id="tracking-verification" label="Código de verificación (opcional)" error={errors.code} hint="Impreso junto al QR. Con él te decimos si tu papel es la versión vigente.">
        <Input id="tracking-verification" name="codigo" value={values.code} onChange={(event): void => setField('code', event.target.value)} placeholder="XXXX-XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} className={`${controlClassName} uppercase`} {...describe('code', 'tracking-verification')} />
      </FormField>

      <button type="submit" disabled={isPending} className="btn-brand w-full sm:w-auto sm:justify-self-start">
        <MorphIcon icon={isPending ? LoaderCircle : Search} size={16} className={isPending ? 'animate-spin' : undefined} />
        {isPending ? 'Buscando…' : 'Verificar documento'}
      </button>
    </form>
  );
};
