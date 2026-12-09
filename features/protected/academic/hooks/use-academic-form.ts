'use client';

import { useCallback, useState, useTransition } from 'react';
import { sileo } from 'sileo';
import type { AcademicResult, FormState } from '../types';

interface UseAcademicFormOptions<V, T> {
  initial: V;
  // Checks done before calling the API; return field errors to stop
  validate?: (values: V) => Record<string, string>;
  save: (values: V) => Promise<AcademicResult<T>>;
  onSaved: (data: T) => void;
  successTitle?: string;
}

// A dialog form: values, per-field errors (from the API too), pending state and a toast on success or failure
export const useAcademicForm = <V, T>({ initial, validate, save, onSaved, successTitle }: UseAcademicFormOptions<V, T>): FormState<V> => {
  const [values, setValues] = useState<V>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  const setField = useCallback(<K extends keyof V>(key: K, value: V[K]): void => {
    setValues((current) => ({ ...current, [key]: value }));
    const prefix = `${String(key)}.`;
    setErrors((current) => {
      const hasMatch = String(key) in current || Object.keys(current).some((k) => k.startsWith(prefix));
      if (!hasMatch) return current;
      const next: Record<string, string> = {};
      for (const [k, msg] of Object.entries(current)) {
        if (k !== String(key) && !k.startsWith(prefix)) next[k] = msg;
      }
      return next;
    });
  }, []);

  const submit = (): void => {
    const local = validate?.(values) ?? {};
    if (Object.keys(local).length > 0) {
      setErrors(local);
      sileo.error({ title: 'Revisa los campos marcados', description: Object.values(local)[0] });
      return;
    }
    startTransition(async (): Promise<void> => {
      const result = await save(values);
      if (!result.ok) {
        setErrors(result.fields ?? {});
        sileo.error({ title: 'No se pudo guardar', description: result.message });
        return;
      }
      sileo.success({ title: successTitle ?? result.message ?? 'Listo' });
      onSaved(result.data);
    });
  };

  return { values, errors, isPending, setField, submit };
};

// Explains why a server action threw instead of answering: after a deploy the open page still points to the old
// build, which the server no longer knows, so a reload fixes it
const actionFailureMessage = (error: unknown): string => {
  const text = error instanceof Error ? error.message : String(error);
  if (/server action|failed-to-find|deployment/i.test(text)) return 'La plataforma se actualizó. Recarga la página (F5) y vuelve a intentarlo.';
  if (/fetch|network|load failed/i.test(text)) return 'Se perdió la conexión. Revisa tu internet y vuelve a intentarlo.';
  return 'Ocurrió un error inesperado. Recarga la página y vuelve a intentarlo.';
};

// Runs a one-off action (delete, change of status…) with a toast; resolves true when it worked
export const runAcademicAction = async <T>(action: Promise<AcademicResult<T>>, success?: string): Promise<AcademicResult<T>> => {
  let result: AcademicResult<T>;
  try {
    result = await action;
  } catch (error) {
    // A thrown action (a tab left open across a deploy, a dropped connection) must not take the whole page down
    const failure: AcademicResult<T> = { ok: false, message: actionFailureMessage(error) };
    sileo.error({ title: 'No se pudo completar', description: failure.message });
    return failure;
  }
  if (result.ok) {
    if (success ?? result.message) sileo.success({ title: success ?? result.message ?? '' });
  } else sileo.error({ title: 'No se pudo completar', description: result.message });
  return result;
};
