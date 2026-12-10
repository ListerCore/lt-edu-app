'use client';

import type { JSX } from 'react';
import { Mail, Phone } from 'lucide';
import { FormField } from '@/components/ui/form-field';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Textarea } from '@/components/ui/textarea';
import { SelectField, StatusPill } from '@/features/protected/academic/components/academic-ui';
import { FormDialog } from '@/features/protected/academic/components/form-dialog';
import { items } from '@/features/protected/academic/data/academic-data';
import { contactRelationLabels, contactStatusLabels, contactTopicLabels, formatInstant, mailStatusClass, mailStatusLabels, NOTE_MAX } from '../data/attention-data';
import { useSetContactRequestStatus } from '../hooks/use-set-contact-request-status';
import type { ContactRequestDialogProps } from '../types';

// The whole inquiry and its state
export const ContactRequestDialog = ({ request, onClose, onSaved }: ContactRequestDialogProps): JSX.Element => {
  const { values, errors, isPending, setField, submit } = useSetContactRequestStatus(request, onSaved);

  return (
    <FormDialog title={request.fullName} description={`${contactTopicLabels[request.topic] ?? request.topic} · ${formatInstant(request.createdAt)}`} submitLabel="Guardar estado" isPending={isPending} onSubmit={submit} onClose={onClose} wide>
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
        <dt className="text-muted-foreground">Escribe como</dt>
        <dd className="text-foreground">{contactRelationLabels[request.relation] ?? request.relation}</dd>
        <dt className="text-muted-foreground">Correo</dt>
        <dd>
          <a href={`mailto:${request.email}`} className="inline-flex items-center gap-1.5 break-all text-brand hover:underline">
            <MorphIcon icon={Mail} size={14} />
            {request.email}
          </a>
        </dd>
        {request.phone && (
          <>
            <dt className="text-muted-foreground">Teléfono</dt>
            <dd>
              <a href={`tel:${request.phone}`} className="inline-flex items-center gap-1.5 text-brand hover:underline">
                <MorphIcon icon={Phone} size={14} />
                {request.phone}
              </a>
            </dd>
          </>
        )}
        {request.interest && (
          <>
            <dt className="text-muted-foreground">Interés</dt>
            <dd className="text-foreground">{request.interest}</dd>
          </>
        )}
        <dt className="text-muted-foreground">Consentimiento</dt>
        <dd className="text-foreground">Ley N.° 29733 · {formatInstant(request.consentRecordedAt)}</dd>
        <dt className="text-muted-foreground">Acuse por correo</dt>
        <dd>
          <StatusPill className={mailStatusClass[request.mailStatus] ?? mailStatusClass.pending}>{mailStatusLabels[request.mailStatus] ?? request.mailStatus}</StatusPill>
        </dd>
        {request.handledByName && (
          <>
            <dt className="text-muted-foreground">Último cambio</dt>
            <dd className="text-foreground">
              {request.handledByName} · {formatInstant(request.handledAt)}
            </dd>
          </>
        )}
      </dl>
      <p className="rounded-lg bg-surface p-4 text-sm leading-6 whitespace-pre-wrap text-foreground">{request.message}</p>
      <FormField id="contact-request-status" label="Estado" required error={errors.status}>
        <SelectField id="contact-request-status" value={values.status} options={items(contactStatusLabels)} onChange={(v): void => setField('status', v)} invalid={Boolean(errors.status)} />
      </FormField>
      <FormField id="contact-request-note" label="Nota interna" hint="Opcional. Qué se respondió o a quién se derivó." error={errors.note}>
        <Textarea id="contact-request-note" rows={3} maxLength={NOTE_MAX} value={values.note} onChange={(e): void => setField('note', e.target.value)} aria-invalid={Boolean(errors.note)} />
      </FormField>
    </FormDialog>
  );
};
