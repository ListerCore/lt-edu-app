'use server';

import { apiRequest, firstFieldError } from '@/lib/api/server';
import { siteInstitution } from '@/lib/site-institution';
import { getSite } from '@/lib/site-server';
import type { ContactRequestBody, ContactRequestPayload, CreateContactRequestResponse } from '../types';

// Server Functions are reachable by direct POST, so required fields are re-checked here (the API validates fully)
const isValidPayload = (payload: ContactRequestPayload): boolean => [payload.full_name, payload.relation, payload.email, payload.topic, payload.message, payload.consent_at].every((value): boolean => typeof value === 'string' && value.trim().length > 0);

// Only the fields of the contract travel, whatever a direct POST to this Server Function adds
const pickPayload = (p: ContactRequestPayload): ContactRequestPayload => ({
  full_name: p.full_name,
  relation: p.relation,
  email: p.email,
  phone: p.phone ?? null,
  topic: p.topic,
  interest: p.interest ?? null,
  message: p.message,
  consent_at: p.consent_at,
});

// POST /contact-requests on lt-edu-api, behind Turnstile; secretaría receives it in the panel (Atención al público ›
// Consultas). The institution is the one this deployment serves: the browser cannot choose it
export const createContactRequestAction = async (payload: ContactRequestPayload, captchaToken: string): Promise<CreateContactRequestResponse> => {
  if (!isValidPayload(payload)) return { ok: false, message: 'Revisa los datos del formulario e inténtalo de nuevo.' };

  if (!captchaToken) return { ok: false, message: 'Completa la verificación de seguridad.' };

  if (!process.env.APP__API__URL) {
    // Development only: production must never acknowledge a message it did not store
    if (process.env.NODE_ENV !== 'production') {
      // No personal data in logs (Ley N.° 29733)
      console.info('[contact-request] APP__API__URL not set, request not persisted');
      return { ok: true, message: 'Mensaje recibido (modo desarrollo).' };
    }
    return { ok: false, message: `No pudimos enviar tu mensaje. Escríbenos a ${(await getSite()).emails.info}.` };
  }

  const body: ContactRequestBody = { ...pickPayload(payload), institution_slug: siteInstitution() };
  const result = await apiRequest<{ id: string }>('/contact-requests', { method: 'POST', body, captchaToken });
  return result.ok ? { ok: true, message: 'Mensaje recibido.' } : { ok: false, message: firstFieldError(result.error) };
};
