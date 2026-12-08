'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';
import { parseTrackingInput, trackingHref } from '../data/tracking-data';
import type { TrackingSearchErrors, TrackingSearchField, TrackingSearchValues, UseTrackingSearchResult } from '../types';

const initialValues: TrackingSearchValues = { tracking: '', code: '' };

// Owns the /seguimiento search: validates both codes locally and opens the document page; the API answers there
export const useTrackingSearch = (): UseTrackingSearchResult => {
  const router = useRouter();
  const [values, setValues] = useState<TrackingSearchValues>(initialValues);
  const [errors, setErrors] = useState<TrackingSearchErrors>({});
  const [isPending, startTransition] = useTransition();

  const setField = useCallback((field: TrackingSearchField, value: string): void => {
    setValues((current): TrackingSearchValues => ({ ...current, [field]: value }));
    // Clear the field error as soon as the user edits it
    setErrors((current): TrackingSearchErrors => (field in current ? { ...current, [field]: undefined } : current));
  }, []);

  const submit = useCallback((): void => {
    const parsed = parseTrackingInput(values.tracking, values.code);
    const next: TrackingSearchErrors = {};
    if (!values.tracking.trim()) next.tracking = 'Ingresa el código de seguimiento del documento.';
    else if (!parsed.tracking) next.tracking = 'El código de seguimiento tiene 12 letras y números. Está al final de la dirección web de la línea «Seguimiento» del documento.';
    if (parsed.code === null) next.code = 'El código de verificación tiene el formato XXXX-XXXX-XXXX.';
    setErrors(next);
    if (next.tracking || next.code || !parsed.tracking) {
      // Move focus to the first field to fix, so keyboard and screen reader users land on the message
      document.getElementById(next.tracking ? 'tracking-code' : 'tracking-verification')?.focus();
      return;
    }
    const href = trackingHref(parsed.tracking, parsed.code ?? '');
    startTransition((): void => router.push(href));
  }, [router, values]);

  return { values, errors, isPending, setField, submit };
};
