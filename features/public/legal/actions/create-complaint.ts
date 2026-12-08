'use server';

import { apiRequest, firstFieldError } from '@/lib/api/server';
import { siteInstitution } from '@/lib/site-institution';
import { getSite } from '@/lib/site-server';
import type { ComplaintBody, ComplaintCreated, ComplaintPayload, CreateComplaintResponse } from '../types';

// Server Functions are reachable by direct POST, so required fields are re-checked here (the API validates fully)
const isValidPayload = (payload: ComplaintPayload): boolean => {
  const required = [payload.full_name, payload.document_number, payload.address, payload.phone, payload.email, payload.service_description, payload.detail, payload.request, payload.accepted_at];
  return (
    required.every((value): boolean => typeof value === 'string' && value.trim().length > 0) &&
    ['dni', 'ce', 'passport', 'ruc'].includes(payload.document_type) &&
    (payload.kind === 'claim' || payload.kind === 'complaint') &&
    (payload.amount === null || typeof payload.amount === 'number') &&
    (payload.guardian_name === null || typeof payload.guardian_name === 'string')
  );
};

// Only the fields of the contract travel, whatever a direct POST to this Server Function adds
const pickPayload = (p: ComplaintPayload): ComplaintPayload => ({
  full_name: p.full_name,
  document_type: p.document_type,
  document_number: p.document_number,
  address: p.address,
  phone: p.phone,
  email: p.email,
  guardian_name: p.guardian_name,
  service_description: p.service_description,
  amount: p.amount,
  kind: p.kind,
  detail: p.detail,
  request: p.request,
  accepted_at: p.accepted_at,
});

// POST /complaints on lt-edu-api, behind Turnstile; the API assigns the correlative sheet number and the 15-business-day
// term. The institution is the one this deployment serves: the browser cannot choose it
export const createComplaintAction = async (payload: ComplaintPayload, captchaToken: string): Promise<CreateComplaintResponse> => {
  if (!isValidPayload(payload)) return { ok: false, message: 'Revisa los datos de la hoja de reclamación.' };

  if (!captchaToken) return { ok: false, message: 'Completa la verificación de seguridad.' };

  const apiUrl = process.env.APP__API__URL;

  if (!apiUrl) {
    // Development only: production must never acknowledge a complaint it did not store
    if (process.env.NODE_ENV !== 'production') {
      // No personal data in logs (Ley N.° 29733)
      console.info('[complaint] APP__API__URL not set, complaint not persisted');
      return { ok: true, message: 'Hoja registrada (modo desarrollo).', code: 'DEV-000000' };
    }
    return { ok: false, message: `No pudimos registrar tu reclamo en línea. Escríbenos a ${(await getSite()).emails.support}.` };
  }

  const body: ComplaintBody = { ...pickPayload(payload), institution_slug: siteInstitution() };
  const result = await apiRequest<ComplaintCreated>('/complaints', { method: 'POST', body, captchaToken });
  return result.ok ? { ok: true, message: 'Hoja registrada.', code: result.data.code, dueOn: result.data.due_on } : { ok: false, message: firstFieldError(result.error) };
};
