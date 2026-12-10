'use client';

import type { JSX } from 'react';
import { LoaderCircle, Mail, Send } from 'lucide';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Textarea } from '@/components/ui/textarea';
import { StatusPill } from '@/features/protected/academic/components/academic-ui';
import { complaintKindLabels, documentTypeLabels, formatCivil, formatInstant, mailStatusClass, mailStatusLabels, RESPONSE_MAX, termLabel } from '../data/attention-data';
import { useAnswerComplaint } from '../hooks/use-answer-complaint';
import { useResendComplaintMail } from '../hooks/use-resend-complaint-mail';
import type { ComplaintDialogProps, DetailRowProps } from '../types';

// A label and its value in the sheet
const DetailRow = ({ label, children }: DetailRowProps): JSX.Element => (
  <>
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="break-words text-foreground">{children}</dd>
  </>
);

// The whole sheet as the consumer filed it, its term, its answer (written once) and the state of its mails
export const ComplaintDialog = ({ complaint: c, onClose, onChanged }: ComplaintDialogProps): JSX.Element => {
  const answer = useAnswerComplaint(c, onChanged);
  const mail = useResendComplaintMail(onChanged);
  const busy = answer.isPending || mail.isPending;
  const term = termLabel(c.status, c.businessDaysLeft);
  const pending = c.status === 'pending';

  return (
    <Dialog open onOpenChange={(isOpen): void => (isOpen || busy ? undefined : onClose())}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2 text-lg font-semibold">
            <span className="font-mono">{c.code}</span>
            <StatusPill className={term.className}>{term.label}</StatusPill>
          </DialogTitle>
          <DialogDescription>
            {complaintKindLabels[c.kind] ?? c.kind} registrado el {formatInstant(c.filedAt)} · plazo hasta el {formatCivil(c.dueOn)}
          </DialogDescription>
        </DialogHeader>

        <section aria-labelledby="complaint-consumer" className="grid gap-3">
          <h3 id="complaint-consumer" className="text-sm font-semibold text-foreground">
            Consumidor
          </h3>
          <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[11rem_minmax(0,1fr)]">
            <DetailRow label="Nombre">{c.fullName}</DetailRow>
            <DetailRow label="Documento">
              {documentTypeLabels[c.documentType] ?? c.documentType} {c.documentNumber}
            </DetailRow>
            <DetailRow label="Domicilio">{c.address}</DetailRow>
            <DetailRow label="Correo">
              <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1.5 break-all text-brand hover:underline">
                <MorphIcon icon={Mail} size={14} />
                {c.email}
              </a>
            </DetailRow>
            {c.phone && <DetailRow label="Teléfono">{c.phone}</DetailRow>}
            {c.guardianName && <DetailRow label="Padre, madre o apoderado">{c.guardianName}</DetailRow>}
          </dl>
        </section>

        <section aria-labelledby="complaint-detail" className="grid gap-3">
          <h3 id="complaint-detail" className="text-sm font-semibold text-foreground">
            Detalle
          </h3>
          <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[11rem_minmax(0,1fr)]">
            <DetailRow label="Proveedor">
              {c.providerName}
              {c.providerAddress && <span className="block text-muted-foreground">{c.providerAddress}</span>}
            </DetailRow>
            <DetailRow label="Bien o servicio">{c.serviceDescription}</DetailRow>
            <DetailRow label="Monto reclamado">{c.amount ? `S/ ${c.amount}` : 'No indicado'}</DetailRow>
            <DetailRow label="Tipo">{complaintKindLabels[c.kind] ?? c.kind}</DetailRow>
          </dl>
          <p className="text-xs font-medium text-muted-foreground">{c.kind === 'claim' ? 'Detalle del reclamo' : 'Detalle de la queja'}</p>
          <p className="rounded-lg bg-surface p-4 text-sm leading-6 whitespace-pre-wrap text-foreground">{c.detail}</p>
          <p className="text-xs font-medium text-muted-foreground">Pedido del consumidor</p>
          <p className="rounded-lg bg-surface p-4 text-sm leading-6 whitespace-pre-wrap text-foreground">{c.request}</p>
        </section>

        <section aria-labelledby="complaint-answer" className="grid gap-3">
          <h3 id="complaint-answer" className="text-sm font-semibold text-foreground">
            Respuesta de la institución
          </h3>
          {pending ? (
            <FormField id="complaint-response" label="Respuesta oficial" required hint={`Se registra una sola vez y se envía al correo del consumidor. Hasta ${RESPONSE_MAX} caracteres.`} error={answer.errors.response}>
              <Textarea id="complaint-response" rows={6} maxLength={RESPONSE_MAX} value={answer.values.response} onChange={(e): void => answer.setField('response', e.target.value)} aria-invalid={Boolean(answer.errors.response)} disabled={busy} />
            </FormField>
          ) : (
            <>
              <p className="rounded-lg bg-surface p-4 text-sm leading-6 whitespace-pre-wrap text-foreground">{c.response}</p>
              <p className="text-xs text-muted-foreground">
                {c.answeredByName || 'Usuario eliminado'} · {formatInstant(c.answeredAt)}
              </p>
            </>
          )}
          <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[11rem_minmax(0,1fr)]">
            <DetailRow label="Copia de la hoja">
              <StatusPill className={mailStatusClass[c.mailStatus] ?? mailStatusClass.pending}>{mailStatusLabels[c.mailStatus] ?? c.mailStatus}</StatusPill>
            </DetailRow>
            <DetailRow label="Respuesta por correo">
              <StatusPill className={mailStatusClass[c.responseMailStatus] ?? mailStatusClass.none}>{mailStatusLabels[c.responseMailStatus] ?? c.responseMailStatus}</StatusPill>
            </DetailRow>
          </dl>
        </section>

        <DialogFooter>
          <button type="button" className="btn-alt" onClick={onClose} disabled={busy}>
            Cerrar
          </button>
          <button type="button" className="btn-alt" onClick={(): void => mail.resend(c)} disabled={busy}>
            <MorphIcon icon={mail.isPending ? LoaderCircle : Mail} size={16} className={mail.isPending ? 'animate-spin' : undefined} />
            Reenviar correo
          </button>
          {pending && (
            <button type="button" className="btn-brand" onClick={answer.submit} disabled={busy}>
              <MorphIcon icon={answer.isPending ? LoaderCircle : Send} size={16} className={answer.isPending ? 'animate-spin' : undefined} />
              Registrar respuesta
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
